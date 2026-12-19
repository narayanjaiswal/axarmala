import {db} from './db';
import {Prisma} from '@prisma/client';
import type {Format} from './formats';

let ready:Promise<void>|undefined;
export function ensureDigital(){
  return ready??=db.$transaction([
    db.$executeRaw`CREATE TABLE IF NOT EXISTS "DigitalRate" ("code" TEXT PRIMARY KEY REFERENCES "Country"("code"),"currency" TEXT NOT NULL,"amount" INTEGER NOT NULL CHECK ("amount">0))`,
    db.$executeRaw`CREATE TABLE IF NOT EXISTS "BookAccess" ("itemId" TEXT PRIMARY KEY REFERENCES "OrderItem"("id") ON DELETE CASCADE,"format" TEXT NOT NULL CHECK ("format" IN ('E','D','B')))`
  ]).then(()=>{}).catch(e=>{ready=undefined;throw e});
}
export async function digitalRate(code:string){
  await ensureDigital();
  const [r]=await db.$queryRaw<{amount:number;currency:string}[]>`SELECT d."amount",c."currency" FROM "DigitalRate" d JOIN "Country" c ON d.code=c.code AND d.currency=c.currency WHERE c.enabled AND c.code=${code}`;
  return r?{amount:r.amount,country:{currency:r.currency}}:undefined;
}
export async function access(items:{id:string}[]){
  const map=new Map<string,Format>();
  if(items.length){
    await ensureDigital();
    const rows=await db.$queryRaw<{itemId:string;format:Format}[]>`SELECT * FROM "BookAccess" WHERE "itemId" IN (${Prisma.join(items.map(i=>i.id))})`;
    for(const r of rows)map.set(r.itemId,r.format);
  }
  return (id:string):Format=>map.get(id)??'E';
}
