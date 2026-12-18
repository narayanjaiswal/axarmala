'use server';

import {cookies,headers} from 'next/headers';
import {randomBytes,randomInt,timingSafeEqual} from 'node:crypto';
import {z} from 'zod';
import {cookieOptions,digest,signInReader,worksheetStore} from '@/lib/worksheet-access';
import {welcomeEmail} from '@/lib/welcome-email';
import {resolveStoreCountry} from '@/lib/store-country';

const challenge='worksheet_challenge';
const emailSchema=z.string().trim().email().max(254);
const invalid='Incorrect or expired code. Try again or request a new code.';
async function send(email:string,message:{subject:string;textContent:string;htmlContent:string}){
  const sender={name:'Axarmala',email:'care@axarmala.com'};
  const response=await fetch('https://api.brevo.com/v3/smtp/email',{
    method:'POST',signal:AbortSignal.timeout(8000),
    headers:{'api-key':process.env.BREVO_API_KEY?.trim()||'','Content-Type':'application/json'},
    body:JSON.stringify({sender,replyTo:sender,to:[{email}],...message})
  });
  if(!response.ok) throw new Error('Email delivery failed');
}

async function reserve(key:string,limit:number,delay:number){
  const store=worksheetStore();
  const old=await store.getWithMetadata(key,{type:'json'});
  if(old && !old.etag) return false;
  const now=Date.now();
  const count=old && now-old.data.start<3600000?old.data.count:0;
  if(count>=limit || (old && now-old.data.last<delay)) return false;
  return (await store.setJSON(key,{start:count?old?.data.start:now,last:now,count:count+1},
    old?{onlyIfMatch:old.etag}:{onlyIfNew:true})).modified;
}
export async function requestCode(value:string){
  const parsed=emailSchema.safeParse(value);
  if(!parsed.success) return {error:'Enter a valid email address.'};
  const email=parsed.data.toLowerCase();
  const ip=(await headers()).get('x-nf-client-connection-ip');
  if((ip && !await reserve('ip/'+digest('ip',ip),30,0)) ||
    !await reserve('mail/'+digest('email',email),5,60000))
    return {error:'Please wait before requesting another code. There is a limit of five codes per email per hour.'};
  const nonce=randomBytes(24).toString('hex');
  const code=String(randomInt(100000,1000000));
  const key='code/'+digest('email',email);
  await worksheetStore().setJSON(key,{proof:digest('otp',email,nonce,code),tries:5,expires:Date.now()+600000});
  await send(email,{subject:'Your Axarmala sign-in code',
    textContent:'Use '+code+' to sign in for free worksheets. Valid for 10 minutes. Do not share this code.',
    htmlContent:'<h2>Axarmala</h2><p>Enter this code to download free worksheets.</p><strong style="font-size:32px;letter-spacing:5px">'+code+'</strong><p>Valid for 10 minutes. Do not share this code. If you did not request it, ignore this email.</p>'});
  (await cookies()).set(challenge,nonce,{...cookieOptions,maxAge:600});
  return {error:''};
}

export async function verifyCode(value:string,code:string){
  const email=emailSchema.parse(value).toLowerCase();
  const jar=await cookies();
  const nonce=jar.get(challenge)?.value;
  if(!nonce || !/^\d{6}$/.test(code)) return {error:invalid};
  const store=worksheetStore();
  const key='code/'+digest('email',email);
  const old=await store.getWithMetadata(key,{type:'json'});
  if(!old?.etag || !old.data.tries || old.data.expires<=Date.now()) return {error:invalid};
  const match=timingSafeEqual(Buffer.from(old.data.proof),Buffer.from(digest('otp',email,nonce,code)));
  const result=await store.setJSON(key,match?{tries:0}:{...old.data,tries:old.data.tries-1},{onlyIfMatch:old.etag});
  if(!result.modified || !match) return {error:invalid};
  await signInReader(email);
  jar.delete(challenge);
  try {
    const country=await resolveStoreCountry();
    const link=new URL('/'+country+'/shop?kind=FREE',process.env.NEXT_PUBLIC_SITE_URL||'https://axarmala.com');
    await send(email,welcomeEmail(link,new Date().getFullYear(),true));
  } catch {console.error('Worksheet welcome email failed');return {error:'',warning:'Signed in, but the welcome email could not be sent.'};}
  return {error:'',warning:''};
}
export async function signOutReader(){
  (await cookies()).delete('worksheet_session');
}
