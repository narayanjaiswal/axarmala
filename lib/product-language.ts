import {db} from '@/lib/db';
import {cache} from 'react';

// Netlify generates Prisma Client without applying new tables to existing stores.
let ready:Promise<void>|undefined;
export async function ensureLanguages(){
  ready??=db.$executeRaw`CREATE TABLE IF NOT EXISTS "ProductLanguage" (
    "productId" TEXT PRIMARY KEY REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "language" TEXT NOT NULL
  )`.then(()=>{}).catch(error=>{ready=undefined;throw error});
  return ready;
}

export const catalogueFields=cache(async()=>{
  await ensureLanguages();
  const rows=await db.product.findMany({
    where:{published:true},select:{id:true,subject:true,languageInfo:{select:{language:true}}}
  });
  return rows.map(p=>({id:p.id,subject:p.subject,language:p.languageInfo?.language||'English'}));
});
