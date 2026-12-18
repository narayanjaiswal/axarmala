'use server';

import {cookies,headers} from 'next/headers';
import {randomUUID,randomBytes,randomInt,timingSafeEqual} from 'node:crypto';
import {z} from 'zod';
import {cookieOptions,digest,signInReader,worksheetDb} from '@/lib/worksheet-access';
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
  const table=await worksheetDb();
  const old=await table.findUnique({where:{id:key}});
  const prior=old?.data as {count:number;start:number;last:number}|undefined;
  const now=Date.now();
  const count=prior && now-prior.start<3600000?prior.count:0;
  if(count>=limit || (prior && now-prior.last<delay)) return false;
  const data={version:randomUUID(),createdAt:new Date(),data:{start:count&&prior?prior.start:now,last:now,count:count+1}};
  if(!old) return (await table.createMany({data:[{id:key,category:'rate',...data}],skipDuplicates:true})).count===1;
  return (await table.updateMany({where:{id:key,version:old.version},data})).count===1;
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
  const table=await worksheetDb();
  const state={version:randomUUID(),createdAt:new Date(),data:{proof:digest('otp',email,nonce,code),tries:5,expires:Date.now()+600000}};
  await table.upsert({where:{id:key},create:{id:key,category:'challenge',...state},update:state});
  if(randomInt(100)===0) await table.deleteMany({where:{category:{in:['challenge','rate']},createdAt:{lt:new Date(Date.now()-7200000)}}});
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
  const table=await worksheetDb();
  const key='code/'+digest('email',email);
  const old=await table.findUnique({where:{id:key}});
  const state=old?.data as {proof:string;tries:number;expires:number}|undefined;
  if(!old || !state?.tries || state.expires<=Date.now()) return {error:invalid};
  const match=timingSafeEqual(Buffer.from(state.proof),Buffer.from(digest('otp',email,nonce,code)));
  const where={id:key,version:old.version};
  const result=match ? await table.deleteMany({where}) :
    await table.updateMany({where,data:{version:randomUUID(),data:{...state,tries:state.tries-1}}});
  if(result.count!==1 || !match) return {error:invalid};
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
