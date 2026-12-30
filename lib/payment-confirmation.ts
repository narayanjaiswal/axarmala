import { emailHeader } from './email-header';
import { createHash } from 'node:crypto';
import { db } from '@/lib/db';
import { labels, type Format } from './formats';

const escapeHtml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

let ready: Promise<number> | undefined;

// Existing Netlify stores generate Prisma Client without running migrations.
function ensureReceipts() {
  return ready ??= db.$executeRaw`CREATE TABLE IF NOT EXISTS "PaymentReceipt" (
    "orderId" TEXT PRIMARY KEY, "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`.catch((error: unknown) => { ready = undefined; throw error; });
}

export async function confirmPayment(id: string) {
  const order = await db.order.findUnique({
    where: { id },
    include: { items: { include: { access: true } } },
  });
  if (!order || order.status !== 'PAID' || !order.paidAt || order.total <= 0) return;
  await ensureReceipts();
  const sent = await db.$queryRaw<{orderId: string}[]>`SELECT "orderId" FROM "PaymentReceipt" WHERE "orderId" = ${id}`;
  if (sent.length) return;

  const key = process.env.BREVO_API_KEY?.trim();
  if (!key || !order.email) throw new Error('Missing payment email configuration or recipient');
  const account = new URL('/account', process.env.NEXT_PUBLIC_SITE_URL || 'https://axarmala.com');
  if (account.protocol !== 'https:') throw new Error('Invalid account URL');
  const currency = order.currency.toUpperCase();
  const formatter = new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'code' });
  const amount = (minor: number) => formatter.format(minor / 10 ** (formatter.resolvedOptions().maximumFractionDigits ?? 2));
  const items = order.items.map(item =>
    item.name + ' · ' + (labels[item.access?.format as Format] || labels.E) + ' — ' + amount(item.amount));
  const reference = 'Order ' + id + ' · ' + order.paidAt.toISOString().slice(0, 10) + ' UTC';
  const total = 'Total paid — ' + amount(order.total);
  const note = 'Sign in with your checkout email to access your books. If you’re new to Axarmala, use the link in your welcome email to set up your account.';
  const sender = { name: 'Axarmala', email: 'care@axarmala.com' };
  const htmlContent = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Payment confirmed</title></head>
<body style="margin:0;background:#fff8eb">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#fff8eb">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#ffffff" style="max-width:560px;border-radius:22px;font:16px/1.6 Arial,sans-serif;color:#172e5c">
${emailHeader(escapeHtml(account.origin))}
<tr><td align="center" style="padding:26px 24px 14px">
  <h1 style="font-size:28px;line-height:34px;margin:0 0 10px;color:#102b66">Payment confirmed</h1>
  Thank you for your purchase! Your books are ready.
</td></tr>
<tr><td style="padding:0 22px">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f1faf8" style="border-radius:14px;color:#172e5c">
    <tr><td style="padding:16px 16px 8px;font-size:14px;overflow-wrap:anywhere">${escapeHtml(reference)}</td></tr>
    ${items.map(line => '<tr><td style="padding:8px 16px;overflow-wrap:anywhere">' + escapeHtml(line) + '</td></tr>').join('')}
    <tr><td style="padding:14px 16px;border-top:1px solid #b9e1da;font-size:19px;color:#08675f"><strong>${escapeHtml(total)}</strong></td></tr>
  </table>
</td></tr>
<tr><td align="center" style="padding:20px 24px 28px">
  <p style="margin:0 0 20px">${note}</p>
  <a href="${escapeHtml(account.href)}" style="display:inline-block;background:#ba420d;color:#fff;padding:15px 26px;border-radius:28px;font-weight:bold;text-decoration:none">Open my library</a>
</td></tr>
<tr><td align="center" bgcolor="#eaf7ff" style="padding:22px 18px;border-radius:0 0 22px 22px;font-size:14px">
  Questions? <a href="mailto:care@axarmala.com" style="color:#114c88">care@axarmala.com</a>
  <p style="margin:12px 0 0"><strong>Axarmala</strong> · Little minds. Big discoveries.</p>
</td></tr></table></td></tr></table></body></html>`;
  // Concurrent Stripe events share one Brevo key, distinct from the welcome email.
  const hex = createHash('sha256').update('axarmala-receipt/' + id).digest('hex');
  const idempotencyKey = [hex.slice(0,8), hex.slice(8,12), '8'+hex.slice(13,16),
    'a'+hex.slice(17,20), hex.slice(20,32)].join('-');
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST', signal: AbortSignal.timeout(7000),
    headers: { 'api-key': key, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender, replyTo: sender, to: [{ email: order.email }], headers: { idempotencyKey },
      subject: 'Payment confirmed — your Axarmala books are ready',
      htmlContent, textContent: ['Payment confirmed. Thank you!', reference, ...items, total, note,
        account.href, 'Help: care@axarmala.com'].join('\n'),
    }),
  });
  if (!response.ok) {
    const failure = await response.json().catch(() => null);
    if (failure?.code !== 'duplicate_parameter' || !/idempotenc/i.test(failure?.message || ''))
      throw new Error('Brevo receipt delivery failed (' + response.status + ')');
  }
  await db.$executeRaw`INSERT INTO "PaymentReceipt" ("orderId") VALUES (${id}) ON CONFLICT DO NOTHING`;
}
