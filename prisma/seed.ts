import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const db=new PrismaClient();
async function main(){
 const countries=[['au','Australia','aud'],['in','India','inr'],['us','United States','usd'],['gb','United Kingdom','gbp'],['ca','Canada','cad'],['nz','New Zealand','nzd'],['sg','Singapore','sgd']];
 for(const [code,name,currency] of countries)await db.country.upsert({where:{code},update:{},create:{code,name,currency}});
 if(process.env.ADMIN_EMAIL&&process.env.ADMIN_PASSWORD){if(process.env.ADMIN_PASSWORD.length<12)throw new Error('ADMIN_PASSWORD must be 12+ characters');await db.user.upsert({where:{email:process.env.ADMIN_EMAIL.toLowerCase()},update:{isAdmin:true},create:{email:process.env.ADMIN_EMAIL.toLowerCase(),isAdmin:true,passwordHash:await bcrypt.hash(process.env.ADMIN_PASSWORD,12)}})}
 const product=await db.product.upsert({where:{slug:'my-first-book-of-seasons'},update:{},create:{slug:'my-first-book-of-seasons',name:'My First Book of Seasons',description:'An illustrated journey through spring, summer, autumn and winter! Fun activities, pronunciation guides and colouring for curious children aged 3–6.',kind:'EBOOK',ageMin:3,ageMax:6,subject:'Science & Nature',pages:11,featured:true,published:false,coverUrl:'/seasons-cover.svg'}});
 const amounts:{[k:string]:number}={au:499,in:14900,us:399,gb:299,ca:599,nz:599,sg:549};
 for(const [code,amount] of Object.entries(amounts))await db.productPrice.upsert({where:{productId_countryCode:{productId:product.id,countryCode:code}},update:{},create:{productId:product.id,countryCode:code,amount}});
 console.log('Seeded countries and draft Seasons product. Upload PDF and cover, then publish from admin.');
}
main().finally(()=>db.$disconnect());
