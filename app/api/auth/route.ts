import { createHash, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { createSession, clearSession } from '@/lib/auth';
import { z } from 'zod';

const emailSchema = z.string().trim().email().max(254).transform(value => value.toLowerCase());
const schema = z.object({
  email: emailSchema,
  password: z.string().min(12).max(100),
  name: z.string().max(80).optional(),
});

// Environment credentials are a server-only bootstrap/recovery mechanism.
// Persist a bcrypt hash so login continues after ADMIN_PASSWORD is removed.
function matchesConfiguredAdmin(email: string, password: string) {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword || adminPassword.length < 12 || email !== adminEmail) return false;
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(password), digest(adminPassword));
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const action = data.action;
    if (action === 'logout') {
      await clearSession();
      return NextResponse.json({ ok: true });
    }
    if (action !== 'register' && action !== 'login') {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
    if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
      return NextResponse.json({ error: 'Sign-in is temporarily unavailable. Please contact the store administrator.' }, { status: 503 });
    }
    if (action === 'register') {
      const d = schema.parse(data);
      const existing = await db.user.findUnique({ where: { email: d.email } });
      if (existing) return NextResponse.json({ error: 'Account already exists' }, { status: 409 });
      const user = await db.user.create({ data: { email: d.email, name: d.name, passwordHash: await bcrypt.hash(d.password, 12) } });
      await createSession(user.id);
      return NextResponse.json({ ok: true });
    }

    const email = emailSchema.parse(data.email);
    const password = z.string().min(1).max(1000).parse(data.password);
    let user = await db.user.findUnique({ where: { email } });
    if (matchesConfiguredAdmin(email, password)) {
      const passwordHash = await bcrypt.hash(password, 12);
      user = await db.user.upsert({
        where: { email },
        create: { email, isAdmin: true, passwordHash },
        update: { isAdmin: true, passwordHash },
      });
    } else if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }
    await createSession(user.id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Please check the information entered' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Sign-in is temporarily unavailable. Please try again later.' }, { status: 503 });
  }
}
