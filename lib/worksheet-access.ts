import {cookies} from 'next/headers';
import {EncryptJWT,jwtDecrypt} from 'jose';
import {createHmac} from 'node:crypto';
import {getUser} from '@/lib/auth';
import {db} from '@/lib/db';
import {randomUUID} from 'node:crypto';

// Existing Netlify deployments run prisma generate without applying schema changes.
let ready:Promise<void>|undefined;
export async function worksheetDb(){
  ready??=(async()=>{
    await db.$executeRaw`CREATE TABLE IF NOT EXISTS "WorksheetEvent" (
      "id" TEXT PRIMARY KEY, "category" TEXT NOT NULL, "data" JSONB NOT NULL,
      "version" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`;
    await db.$executeRaw`CREATE INDEX IF NOT EXISTS "WorksheetEvent_category_createdAt_idx"
      ON "WorksheetEvent" ("category","createdAt")`;
  })().catch(error=>{ready=undefined;throw error;});
  await ready;
  return db.worksheetEvent;
}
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
  const table=await worksheetDb();
  const rows=await table.findMany({where:{category:'download'},orderBy:{createdAt:'desc'},take:100});
  return rows.map(row=>row.data as unknown as DownloadRecord);
}
export async function recordDownload(entry:DownloadRecord){
  const table=await worksheetDb();
  await table.create({data:{id:entry.id,category:'download',version:randomUUID(),data:{...entry}}});
}
