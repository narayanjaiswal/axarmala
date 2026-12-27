import {db} from './db';

// Existing stores deploy with prisma generate, without a schema push.
let ready:Promise<void>|undefined;
export function ensureLearning(){
  return ready??=db.$executeRaw`CREATE TABLE IF NOT EXISTS "ProductLearning" (
    "productId" TEXT PRIMARY KEY REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "benefit" TEXT NOT NULL
  )`.then(()=>db.$executeRaw`ALTER TABLE "ProductLearning" ADD COLUMN IF NOT EXISTS "skills" TEXT`).then(()=>{}).catch(error=>{ready=undefined;throw error});
}
