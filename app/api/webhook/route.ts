import { notifyCancellation } from '@/lib/checkout-cancellation';
import { confirmPayment } from '@/lib/payment-confirmation';
import { z } from 'zod';
import { pendingPassword, welcome } from '@/lib/guest-account';
import { NextRequest,NextResponse } from 'next/server';import Stripe from 'stripe';import {stripe} from '@/lib/stripe';import {db} from '@/lib/db';
export const runtime='nodejs';
export async function POST(req:NextRequest){const signature=req.headers.get('stripe-signature');const secret=process.env.STRIPE_WEBHOOK_SECRET;if(!signature||!secret)return new NextResponse('Webhook not configured',{status:400});let event:Stripe.Event;try{event=stripe().webhooks.constructEvent(await req.text(),signature,secret)}catch{return new NextResponse('Invalid signature',{status:400})}
if(event.type==='checkout.session.completed'||event.type==='checkout.session.async_payment_succeeded'){
  const session = event.data.object as Stripe.Checkout.Session;
  const id = session.metadata?.orderId;
  if (id && session.payment_status==='paid') {
    try {
      const guest = session.metadata?.guest === 'yes';
      await db.$transaction(async tx=>{
        const order = await tx.order.findUnique({where:{id}});
        if (!order || order.stripeSessionId!==session.id || order.currency.toLowerCase()!==session.currency ||
            order.total!==session.amount_total) throw new Error('Order mismatch');
        if(order.status!=='PENDING') return;
        const changed = await tx.order.updateMany({where:{id,status:'PENDING'},data:{
          status:'PAID',paidAt:new Date(),stripePaymentIntentId:typeof session.payment_intent==='string'?session.payment_intent:null
        }});
        if(!changed.count || !guest || order.userId) return;
        const email = z.string().trim().email().max(254).parse(session.customer_details?.email || session.customer_email).toLowerCase();
        let user = await tx.user.findUnique({where:{email}});
        if(!user) user = await tx.user.create({data:{email,passwordHash:pendingPassword(id)}});
        await tx.order.update({where:{id},data:{userId:user.id,email}});
      });
      const emails = await Promise.allSettled([confirmPayment(id), guest ? welcome(id) : Promise.resolve()]);
      if (emails.some(result => result.status === 'rejected')) throw new Error('Email delivery failed');
    } catch {
      console.error('Payment fulfilment or email failed',id);
      return new NextResponse('Retry fulfilment',{status:500});
    }
  }
}
if (event.type === 'checkout.session.expired') {
  try {
    await notifyCancellation(event.data.object as Stripe.Checkout.Session);
  } catch {
    return new NextResponse('Retry cancellation notice', {status: 500});
  }
}
if(event.type==='checkout.session.async_payment_failed'){const session=event.data.object as Stripe.Checkout.Session;await db.order.updateMany({where:{stripeSessionId:session.id,status:'PENDING'},data:{status:'FAILED'}})}if(event.type==='charge.refunded'){const charge=event.data.object as Stripe.Charge;await db.order.updateMany({where:{stripePaymentIntentId:typeof charge.payment_intent==='string'?charge.payment_intent:'none',status:'PAID'},data:{status:'REFUNDED'}})}return NextResponse.json({received:true})}
