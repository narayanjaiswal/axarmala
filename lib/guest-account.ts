import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { db } from '@/lib/db';

export function guestReady() {
  return Boolean(process.env.STRIPE_WEBHOOK_SECRET && process.env.RESEND_API_KEY &&
    process.env.AXARMALA_FROM_EMAIL && (process.env.SESSION_SECRET?.length ?? 0) >= 32 &&
    /^https:\/\//.test(process.env.NEXT_PUBLIC_SITE_URL || ''));
}

export function pendingPassword(orderId:string) {
  return 'invite:'+orderId+':'+randomBytes(32).toString('hex');
}

function signature(id:string, marker:string, expires:number) {
  const key = process.env.SESSION_SECRET;
  if (!key || key.length < 32) throw new Error('Account setup unavailable');
  return createHmac('sha256',key).update(JSON.stringify(['activate',id,marker,expires])).digest('hex');
}

export function validInvite(id:string, marker:string, expires:number, proof:string) {
  return marker.startsWith('invite:') && expires > Date.now() && /^[a-f0-9]{64}$/.test(proof) &&
    timingSafeEqual(Buffer.from(proof),Buffer.from(signature(id,marker.replace(/:sent$/,''),expires)));
}

export async function welcome(orderId:string) {
  const order = await db.order.findUnique({where:{id:orderId},include:{user:true}});
  const user = order?.user;
  if (!order || order.status !== 'PAID' || !user || user.isAdmin || !order.paidAt) return;
  const marker = user.passwordHash;
  if (!marker.startsWith('invite:'+orderId+':') || marker.endsWith(':sent')) return;
  if (!guestReady()) throw new Error('Welcome email configuration missing');
  const expires = order.paidAt.getTime()+7*86400000;
  const link = new URL('/activate',process.env.NEXT_PUBLIC_SITE_URL!);
  link.hash = new URLSearchParams({id:user.id, expires:String(expires), proof:signature(user.id,marker,expires)}).toString();
  const response = await fetch('https://api.resend.com/emails',{
    method:'POST', signal:AbortSignal.timeout(7000),
    headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json',
      'Idempotency-Key':'welcome/'+orderId},
    body:JSON.stringify({from:process.env.AXARMALA_FROM_EMAIL,to:[user.email],
      subject:'Welcome to Axarmala! Your books are ready',
      text:['Welcome to Axarmala!', '', 'Thanks for your purchase. We created your account so you can download your books again anytime.',
        'Set your password using this one-time link within 7 days:',link.href,'',
        'After signing in, open My downloads to find your PDFs.',
        'If you did not make this purchase, ignore this email.'].join('\n')})
  });
  if (!response.ok) throw new Error('Welcome delivery failed');
  await db.user.updateMany({where:{id:user.id,passwordHash:marker},data:{passwordHash:marker+':sent'}});
}
