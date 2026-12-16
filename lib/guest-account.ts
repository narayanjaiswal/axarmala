import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { db } from '@/lib/db';

export function guestReady() {
  return Boolean(process.env.STRIPE_WEBHOOK_SECRET && process.env.BREVO_API_KEY?.trim() && (process.env.SESSION_SECRET?.length ?? 0) >= 32 &&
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
  const sender = {name:'Axarmala',email:'care@axarmala.com'};
  // Derive the same UUID for every retry of this welcome message.
  const hex = createHash('sha256').update('axarmala-welcome/'+orderId).digest('hex');
  const idempotencyKey = [hex.slice(0,8),hex.slice(8,12),'8'+hex.slice(13,16),
    'a'+hex.slice(17,20),hex.slice(20,32)].join('-');
  const response = await fetch('https://api.brevo.com/v3/smtp/email',{
    method:'POST', signal:AbortSignal.timeout(7000),
    headers:{'api-key':process.env.BREVO_API_KEY!.trim(),'Content-Type':'application/json','accept':'application/json'},
    body:JSON.stringify({sender,replyTo:sender,to:[{email:user.email}],headers:{idempotencyKey},
      subject:'Welcome to Axarmala! Your books are ready',
      textContent:['Welcome to Axarmala!', '', 'Thanks for your purchase. We created your account so you can download your books again anytime.',
        'Set your password using this one-time link within 7 days:',link.href,'',
        'After signing in, open My downloads to find your PDFs.',
        'If you did not make this purchase, ignore this email.'].join('\n')})
  });
  if (!response.ok) {
    const failure = await response.json().catch(()=>null);
    if (failure?.code !== 'duplicate_parameter' || !/idempotenc/i.test(failure?.message || ''))
      throw new Error('Brevo welcome delivery failed ('+response.status+')');
  }
  await db.user.updateMany({where:{id:user.id,passwordHash:marker},data:{passwordHash:marker+':sent'}});
}
