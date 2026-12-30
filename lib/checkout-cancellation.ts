import { createHmac, createHash, timingSafeEqual } from 'node:crypto';
import type Stripe from 'stripe';
import { z } from 'zod';
import { db } from './db';
import { stripe } from './stripe';
import { cancellationEmail } from './cancellation-email';

function signature(id: string, path: string) {
  return createHmac('sha256', process.env.SESSION_SECRET || process.env.STRIPE_SECRET_KEY!)
    .update(JSON.stringify(['cancel-checkout', id, path])).digest('hex');
}

export function cancelUrl(site: string, id: string, path: string) {
  return site + '/api/checkout/cancel?' + new URLSearchParams({id, path, proof: signature(id, path)});
}

export function validReturn(id: string, path: string, proof: string) {
  return /^[a-z0-9]{1,80}$/i.test(id) && /^\/[a-z]{2}\//.test(path) &&
    /^[a-f0-9]{64}$/.test(proof) && timingSafeEqual(Buffer.from(proof), Buffer.from(signature(id, path)));
}

let ready: Promise<number> | undefined;
function ensureCancellations() {
  return ready ??= db.$executeRaw`CREATE TABLE IF NOT EXISTS "CheckoutCancellation" (
    "orderId" TEXT PRIMARY KEY, "sentAt" TIMESTAMP(3)
  )`.catch((error: unknown) => { ready = undefined; throw error; });
}

export async function cancelCheckout(id: string) {
  const order = await db.order.findUnique({where: {id}});
  if (order?.status !== 'PENDING' || !order.stripeSessionId) return;
  const sessions = stripe().checkout.sessions;
  const session = await sessions.retrieve(order.stripeSessionId);
  if (session.metadata?.orderId !== id || session.payment_status !== 'unpaid') return;
  if (session.status === 'expired') return notifyCancellation(session);
  if (session.status !== 'open') return;
  await ensureCancellations();
  await db.checkoutCancellation.upsert({where: {orderId: id}, create: {orderId: id}, update: {}});
  // Stripe refuses expiration if another tab has already completed payment.
  const expired = await sessions.expire(session.id);
  await notifyCancellation(expired, session.customer_details?.email || session.customer_email);
}

export async function notifyCancellation(session: Stripe.Checkout.Session, fallback?: string | null) {
  const orderId = session.metadata?.orderId;
  if (!orderId || session.status !== 'expired' || session.payment_status !== 'unpaid') return;
  await ensureCancellations();
  const record = await db.checkoutCancellation.findUnique({where: {orderId}});
  if (!record || record.sentAt) return;
  const order = await db.order.findUnique({where: {id: orderId}});
  if (order?.status !== 'PENDING' || order.stripeSessionId !== session.id) return;
  const address = z.string().trim().email().max(254).safeParse(
    order.email || session.customer_details?.email || session.customer_email || fallback);
  if (!address.success) return;

  const key = process.env.BREVO_API_KEY?.trim();
  if (!key) throw new Error('Brevo unavailable');
  const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://axarmala.com').origin;
  if (!origin.startsWith('https://')) throw new Error('Invalid storefront URL');
  const sender = {name: 'Axarmala', email: 'care@axarmala.com'};
  const hex = createHash('sha256').update('axarmala-cancellation/' + orderId).digest('hex');
  const idempotencyKey = [hex.slice(0,8), hex.slice(8,12), '4'+hex.slice(13,16),
    'a'+hex.slice(17,20), hex.slice(20,32)].join('-');
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST', signal: AbortSignal.timeout(6000),
    headers: {'api-key': key, 'Content-Type': 'application/json', accept: 'application/json'},
    body: JSON.stringify({sender, replyTo: sender, to: [{email: address.data}],
      headers: {idempotencyKey}, ...cancellationEmail(origin)}),
  });
  if (!response.ok) {
    const failure = await response.json().catch(() => null);
    if (failure?.code !== 'duplicate_parameter' || !/idempotenc/i.test(failure?.message || ''))
      throw new Error('Brevo cancellation delivery failed');
  }
  await db.checkoutCancellation.update({where: {orderId}, data: {sentAt: new Date()}});
}
