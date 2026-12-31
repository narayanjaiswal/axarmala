import type Stripe from 'stripe';
import { checkoutProduct, checkoutBrand, brandingRejected } from '@/lib/checkout-summary';
import { money } from '@/lib/countries';
import { cancelUrl } from '@/lib/checkout-cancellation';
import {baseId,formatOf,quote,validKey} from '@/lib/formats';
import {digitalRate,ensureDigital} from '@/lib/digital';
import { productPath } from '@/lib/product-path';
import { guestReady } from '@/lib/guest-account';
import { NextRequest,NextResponse } from 'next/server';import {z} from 'zod';import {db} from '@/lib/db';import {getUser} from '@/lib/auth';import {stripe} from '@/lib/stripe';import {resolveStoreCountry} from '@/lib/store-country';import {pricesFor,pickPrice} from '@/lib/pricing';
export const runtime='nodejs';
const schema=z.object({confirmedQuote:z.string().max(100).optional(),source:z.enum(["cart","product"]).default("cart"),country:z.string().regex(/^[a-z]{2}$/),productIds:z.array(z.string().regex(validKey)).min(1).max(20)});
export async function POST(req:NextRequest){try{const user=await getUser();if(!user && !guestReady())return NextResponse.json({error:'Please sign in or register before purchasing.',login:'/login'},{status:401});const data=schema.parse(await req.json());const ids=data.productIds.map(baseId);
if(new Set(ids).size!==ids.length)return NextResponse.json({error:'Choose one format per title.'},{status:400});
const formats=new Map(data.productIds.map(k=>[baseId(k),formatOf(k)] as const));// The country is never chosen by the visitor: always charge in the detected storefront.
const country=await db.country.findUnique({where:{code:await resolveStoreCountry()}});if(!country?.enabled)return NextResponse.json({error:'Country is not available'},{status:400});const products=await db.product.findMany({where:{id:{in:ids},published:true,pdfPath:{not:null}},include:pricesFor(country.code)});if(products.length!==ids.length)return NextResponse.json({error:'One or more products are unavailable in this country'},{status:400});
// Use the country price, or the US (USD) price when the product has none for this country.
const rate=await digitalRate(country.code);
const items=products.map(p=>({product:p,price:quote(pickPrice(p.prices,country.code),p.kind==='WORKSHEET'?undefined:rate,formats.get(p.id)!)!}));if(items.some(i=>!i.product.pdfPath || !i.price || i.price.amount<=0))return NextResponse.json({error:'Please review the available paid items in your cart.'},{status:400});
const currency=items[0].price.country.currency.toLowerCase();if(items.some(i=>i.price.country.currency.toLowerCase()!==currency))return NextResponse.json({error:'These items are priced in different currencies. Please buy them separately.'},{status:400});const amount=items.reduce((sum,i)=>sum+i.price.amount,0);if(amount<1)return NextResponse.json({error:'Invalid price'},{status:400});
  // Recalculate on every request, before creating any order or Stripe session.
  const quoteKey = [country.code, currency, amount].join(':');
  if (data.country !== country.code && data.confirmedQuote !== quoteKey) {
    return NextResponse.json({
      quoteKey, market: country.name,
      total: money(amount, currency, country.code) + ' ' + currency.toUpperCase(),
    }, {status:409});
  }
  if(!process.env.STRIPE_SECRET_KEY)return NextResponse.json({error:'Stripe checkout is not configured yet.'},{status:503});
const order=await db.order.create({data:{userId:user?.id ?? null,email:user?.email ?? "",countryCode:country.code,currency,total:amount,items:{create:items.map(({product:p,price})=>({access:{create:{format:formats.get(p.id)!}},productId:p.id,amount:price.amount,name:p.name}))}}});try{const site = req.nextUrl.hostname === 'axarmala-store--axarmala.netlify.app'
  ? 'https://axarmala-store--axarmala.netlify.app'
  : new URL(process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).origin;
const cancelPath = data.source === 'product' && items.length === 1
  ? productPath(country.code,items[0].product)
  : '/'+country.code+'/cart';
const sessions = stripe().checkout.sessions;
const params: Stripe.Checkout.SessionCreateParams = {
  ui_mode: 'hosted',
  mode: 'payment',
  ...(user ? { customer_email: user.email } : {
    custom_text: {submit: {message: 'After payment, we’ll use your email to create or find your Axarmala account so you can access your books.'}},
  }),
  client_reference_id: order.id,
  metadata: {orderId: order.id, country: country.code, guest: user ? 'no' : 'yes'},
  line_items: items.map(({product, price}) => ({
    quantity: 1,
    price_data: {
      currency,
      unit_amount: price.amount,
      product_data: checkoutProduct(product, formats.get(product.id)!, site),
    },
  })),
  success_url: site + '/checkout/success?session_id={CHECKOUT_SESSION_ID}',
  cancel_url: cancelUrl(site, order.id, cancelPath),
};
const branded = {...params, branding_settings: checkoutBrand(site)};
const key = 'checkout-' + order.id;
const session = await sessions.create(branded, {idempotencyKey: key}).catch(error => {
  if (!brandingRejected(error)) throw error;
  return sessions.create(params, {idempotencyKey: key + '-default-brand'});
});
if(!session.url)throw new Error("Stripe did not return a checkout URL");
await db.order.update({where:{id:order.id},data:{stripeSessionId:session.id}});return NextResponse.json({url:session.url})}catch(error){await db.order.update({where:{id:order.id},data:{status:'FAILED'}});throw error}}catch(e){console.error('checkout',e);return NextResponse.json({error:e instanceof z.ZodError?'Invalid checkout information':'Unable to start checkout'},{status:400})}}
