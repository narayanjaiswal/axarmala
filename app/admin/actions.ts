'use server';
import {revalidatePath} from 'next/cache';import {redirect} from 'next/navigation';import {db} from '@/lib/db';import {requireAdmin} from '@/lib/auth';import {z} from 'zod';
const str=(form:FormData,name:string)=>String(form.get(name)||'').trim();
const slugify=(text:string)=>text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80);
export async function saveProduct(form: FormData): Promise<{error: string}> {
  try {
    await requireAdmin();
  } catch {
    return {error:'Please sign in as an admin in another tab, then retry this save.'};
  }
  const id = str(form,'id');
  const name = str(form,'name');
  const slug = slugify(str(form,'slug') || name);
  const description = str(form,'description');
  const kind = str(form,'kind');
  const ageMin = Number(str(form,'ageMin'));
  const ageMax = Number(str(form,'ageMax'));
  const pages = Number(str(form,'pages'));
  const pdfPath = str(form,'pdfPath') || null;
  const published = form.get('published') === 'on';
  if (name.length < 3 || name.length > 150) return {error:'Use 3–150 characters for the title.'};
  if (!slug) return {error:'Enter a URL slug containing English letters or numbers.'};
  if (description.length < 10 || description.length > 5000)
    return {error:'Description must be 10–5,000 characters. Current length: '+description.length+'.'};
  if (kind !== 'EBOOK' && kind !== 'WORKBOOK' && kind !== 'WORKSHEET' && kind !== 'BUNDLE')
    return {error:'Select a valid product type.'};
  if (!Number.isInteger(ageMin) || !Number.isInteger(ageMax) || ageMin < 3 || ageMax > 6 || ageMin > ageMax)
    return {error:'Choose ages from 3 to 6, with the minimum age first.'};
  if (!Number.isInteger(pages) || pages < 1 || pages > 2000)
    return {error:'Enter a whole number of pages from 1 to 2,000.'};
  if (published && !pdfPath) return {error:'Upload a PDF or untick Publish to save a draft.'};
  const data = {
    name, slug, description, kind:kind as 'EBOOK'|'WORKBOOK'|'WORKSHEET'|'BUNDLE',
    ageMin, ageMax, pages, pdfPath, published, subject:str(form,'subject') || 'General Learning',
    coverUrl:str(form,'coverUrl') || null, featured:form.get('featured') === 'on'
  };
  try {
    if (id) await db.product.update({where:{id},data});
    else await db.product.create({data});
  } catch (err) {
    const code = err instanceof Error && 'code' in err ? String(err.code) : 'unknown';
    if (code === 'P2002') return {error:'The URL slug “'+slug+'” is already in use. Edit the existing book or choose a different URL slug.'};
    if (code === 'P2025') return {error:'This book no longer exists. Check the product list in another tab.'};
    console.error('Admin product save failed', {code, operation:id?'update':'create'});
    return {error:'Could not confirm the save. Check the product list in another tab before retrying.'};
  }
  revalidatePath('/admin');
  return {error:''};
}
export async function saveCountry(form:FormData){await requireAdmin();const code=z.string().regex(/^[a-z]{2}$/).parse(str(form,'code').toLowerCase());const currency=z.string().regex(/^[a-z]{3}$/).parse(str(form,'currency').toLowerCase());const name=z.string().min(2).max(90).parse(str(form,'name'));await db.country.upsert({where:{code},update:{name,currency,enabled:form.get('enabled')==='on'},create:{code,name,currency,enabled:form.get('enabled')==='on'}});revalidatePath('/admin');redirect('/admin?tab=countries')}
export async function savePrice(form:FormData){await requireAdmin();const productId=str(form,'productId');const countryCode=str(form,'countryCode');const country=await db.country.findUnique({where:{code:countryCode}});if(!country)throw new Error('Country not found');const amount=z.coerce.number().finite().min(0.5).max(10000).parse(str(form,'amount'));const compare=z.coerce.number().finite().min(0).max(10000).parse(str(form,'compareAt')||'0');const toCents=(n:number)=>Math.round(n*100);await db.productPrice.upsert({where:{productId_countryCode:{productId,countryCode}},update:{amount:toCents(amount),compareAt:compare?toCents(compare):null,enabled:form.get('enabled')==='on'},create:{productId,countryCode,amount:toCents(amount),compareAt:compare?toCents(compare):null,enabled:form.get('enabled')==='on'}});revalidatePath('/admin');redirect('/admin?tab=pricing')}
