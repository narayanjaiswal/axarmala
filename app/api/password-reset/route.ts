import { after, NextRequest, NextResponse } from 'next/server';
import { createHmac, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '@/lib/db';
import { worksheetDb } from '@/lib/worksheet-access';
import { emailHeader } from '@/lib/email-header';
import { getUser } from '@/lib/auth';

const request = z.discriminatedUnion('action', [
  z.object({ action: z.literal('request'), email: z.string().trim().email().max(254).toLowerCase() }),
  z.object({ action: z.literal('self') }),
  z.object({ action: z.literal('reset'), id: z.string().min(1).max(128),
    expires: z.number().int().positive(), proof: z.string().regex(/^[a-f0-9]{64}$/),
    password: z.string().min(12).refine(p => Buffer.byteLength(p) <= 72) })
]);

function sign(...parts: unknown[]) {
  return createHmac('sha256', process.env.SESSION_SECRET!)
    .update(JSON.stringify(['password-reset-v1', ...parts])).digest('hex');
}

// Atomic counters shared by all serverless instances, using the existing event store.
async function allowed(scope: string, value: string, seconds: number, limit: number) {
  const id = 'reset-' + sign(scope, value, Math.floor(Date.now() / (seconds * 1000)));
  return (await db.$executeRaw`
    INSERT INTO "WorksheetEvent" ("id","category","data","version")
    VALUES (${id}, 'reset-limit', '{}'::jsonb, '1')
    ON CONFLICT ("id") DO UPDATE SET "version" = ("WorksheetEvent"."version"::int + 1)::text
    WHERE "WorksheetEvent"."version"::int < ${limit}`) === 1;
}

async function deliver(email: string, origin: string) {
  const user = await db.user.findUnique({ where: { email } });
  if (!user || user.isAdmin) return;
  const expires = Date.now() + 30 * 60_000;
  const link = new URL('/reset-password', origin);
  link.hash = new URLSearchParams({ id: user.id, expires: String(expires),
    proof: sign(user.id, user.email, user.passwordHash, expires) }).toString();
  const sender = { name: 'Axarmala', email: 'care@axarmala.com' };
  const note = 'This link expires in 30 minutes. If you didn’t request a password reset, you can ignore this email.';
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST', signal: AbortSignal.timeout(7000),
    headers: { 'api-key': process.env.BREVO_API_KEY!.trim(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ sender, replyTo: sender, to: [{ email: user.email }],
      subject: 'Reset your Axarmala password',
      textContent: 'Choose a new password for your Axarmala account.\n' + link.href + '\n\n' + note,
      htmlContent: `<table role="presentation" align="center" width="100%" style="max-width:560px;font:16px Arial;color:#193455">
        ${emailHeader(origin)}<tr><td style="padding:24px">
        <h2>Reset your password</h2><p>Choose a new password to get back to your family’s library.</p>
        <p style="margin:30px 0"><a style="background:#12675f;color:white;padding:14px 22px;border-radius:24px" href="${link.href.replace(/&/g,'&amp;')}">Choose a new password</a></p>
        <p>${note}</p><p>Axarmala.com · care@axarmala.com</p></td></tr></table>`
    })
  });
  if (!response.ok) throw new Error('Reset delivery failed');
}

export async function POST(req: NextRequest) {
  const fail = (status = 400) => NextResponse.json({ ok: false }, { status });
  if (!req.headers.get('content-type')?.startsWith('application/json')) return fail();
  const parsed = request.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail();
  const data = parsed.data;
  const ok = () => NextResponse.json({ ok: true });
  if ((process.env.SESSION_SECRET?.length ?? 0) < 32) return fail(503);
  if (data.action === 'reset') {
    const { id, expires, proof, password } = data;
    if (expires <= Date.now()) return fail();
    const user = await db.user.findUnique({ where: { id } });
    if (!user || user.isAdmin || !timingSafeEqual(Buffer.from(proof),
      Buffer.from(sign(id, user.email, user.passwordHash, expires)))) return fail();
    const passwordHash = await bcrypt.hash(password, 12);
    // Only one request can replace the credential that signed this link.
    const result = await db.user.updateMany({
      where: { id, email: user.email, isAdmin: false, passwordHash: user.passwordHash },
      data: { passwordHash }
    });
    return result.count === 1 ? ok() : fail();
  }
  const email = data.action === 'self' ? (await getUser())?.email : data.email;
  if (!email) return fail(401);
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site?.startsWith('https://') || !process.env.BREVO_API_KEY?.trim()) return fail(503);
  const origin = new URL(site).origin;
  await worksheetDb();
  const ip = req.headers.get('x-nf-client-connection-ip') || 'unknown';
  if (!await allowed('ip', ip, 900, 30)) return fail(429);
  if (await allowed('minute', email, 60, 1) && await allowed('hour', email, 3600, 4)) {
    after(async () => {
      try {
        await deliver(email, origin);
        await db.worksheetEvent.deleteMany({ where: { category: 'reset-limit',
          createdAt: { lt: new Date(Date.now() - 7200000) } } });
      } catch { console.error('Password reset delivery or cleanup failed'); }
    });
  }
  return ok();
}
