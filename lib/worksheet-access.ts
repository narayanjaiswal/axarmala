import {cookies} from 'next/headers';
import {EncryptJWT,jwtDecrypt} from 'jose';
import {createHmac} from 'node:crypto';
import {getUser} from '@/lib/auth';
import {getStore} from '@netlify/blobs';

export const worksheetStore=()=>getStore({name:'worksheet-access',consistency:'strong'});
export function digest(...values:string[]){
  const secret=process.env.SESSION_SECRET;
  if(!secret || secret.length<32) throw new Error('Worksheet session unavailable');
  return createHmac('sha256',secret).update(JSON.stringify(['worksheets',...values])).digest('hex');
}
export const cookieOptions={httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax' as const,path:'/'};
const session='worksheet_session';
const sessionKey=()=>Buffer.from(digest('session-key'),'hex');

export async function signInReader(email:string){
  const token=await new EncryptJWT({email}).setProtectedHeader({alg:'dir',enc:'A256GCM'})
    .setAudience('worksheets').setIssuedAt().setExpirationTime('14d').encrypt(sessionKey());
  (await cookies()).set(session,token,{...cookieOptions,maxAge:14*86400});
}
export async function reader(){
  const user=await getUser();
  if(user) return {email:user.email,account:true};
  const token=(await cookies()).get(session)?.value;
  if(!token) return null;
  try{
    const {payload}=await jwtDecrypt(token,sessionKey(),{audience:'worksheets'});
    if(typeof payload.email==='string') return {email:payload.email,account:false};
  }catch {return null;}
  return null;
}

export type DownloadRecord={id:string;email:string;countryCode:string;name:string;format:string;time:number};
export async function recentDownloads():Promise<DownloadRecord[]>{
  return (await worksheetStore().get('recent-downloads',{type:'json'}))??[];
}
export async function recordDownload(entry:DownloadRecord){
  const store=worksheetStore();
  for(let i=0;i<5;i++){
    const old=await store.getWithMetadata('recent-downloads',{type:'json'});
    if(old && !old.etag) throw new Error('Missing download version');
    const rows:DownloadRecord[]=old?.data??[];
    const result=await store.setJSON('recent-downloads',[entry,...rows].slice(0,100),
      old?{onlyIfMatch:old.etag}:{onlyIfNew:true});
    if(result.modified) return;
  }
  throw new Error('Worksheet log busy');
}
