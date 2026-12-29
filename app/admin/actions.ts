'use server';
import {skills} from '@/lib/book-skills';
import {ensureLearning} from '@/lib/product-learning';
import {ensureLanguages} from '@/lib/product-language';

import {ageRanges} from '@/lib/age-ranges';
import {uploadStore} from '@/lib/uploads';

const uploadedPdf = /^blob:pdf\/[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.pdf$/i;

async function retirePdf(path:string) {
  if (!uploadedPdf.test(path)) return false;
  for (let attempt=0; attempt<3; attempt++) {
    try {
      if (await db.product.findFirst({where:{pdfPath:path},select:{id:true}})) return true;
      await uploadStore().delete(path.slice(5));
      return true;
    } catch {
      if (attempt<2) await new Promise(resolve=>setTimeout(resolve,150*(attempt+1)));
    }
  }
  return false;
}
import {isGalleryImage,readGallery,writeGallery} from '@/lib/product-gallery';
import {revalidatePath} from 'next/cache';import {redirect} from 'next/navigation';import {db} from '@/lib/db';import {requireAdmin} from '@/lib/auth';import {z} from 'zod';
const str=(form:FormData,name:string)=>String(form.get(name)||'').trim();
const slugify=(text:string)=>text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80);
export async function saveProduct(form: FormData): Promise<{error: string; cleanupWarning?:boolean}> {
  try {
    await requireAdmin();
  } catch {
    return {error:'Please sign in as an admin in another tab, then retry this save.'};
  }
  const id = str(form,'id');
  const name = str(form,'name');
  const slug = slugify(str(form,'slug') || name);
  const description = str(form,'description');
  const benefit = str(form,'benefit');
  const selected=new Set(form.getAll('skills'));
  const learning={benefit, ...(form.has('skillsPresent') ? {
    skills:skills.filter(skill=>selected.has(skill.id)).map(skill=>skill.id).join(',')
  } : {})};
  if (benefit.length>5000) return {error:'Keep the learning benefit to 5,000 characters or fewer.'};
  const kind = str(form,'kind');
  const language=str(form,'language').replace(/\s+/g,' ');
  if(!language || language.length>50) return {error:'Enter a language of up to 50 characters.'};
  const range=str(form,'ageRange');
  if (!ageRanges.includes(range)) return {error:'Choose an age range.'};
  const [ageMin,ageMax]=range.split('-').map(Number);
  const images=form.getAll('galleryImage').map(String);
  if (!images.every(isGalleryImage)) return {error:'Please upload the gallery images again.'};
  const pages = Number(str(form,'pages'));
  const pdfPath = str(form,'pdfPath') || null;
  if (name.length < 3 || name.length > 150) return {error:'Use 3–150 characters for the title.'};
  if (!slug) return {error:'Enter a URL slug containing English letters or numbers.'};
  if (description.length < 10 || description.length > 5000)
    return {error:'The activity description must be 10–5,000 characters. Current length: '+description.length+'.'};
  if (kind !== 'EBOOK' && kind !== 'WORKBOOK' && kind !== 'WORKSHEET' && kind !== 'BUNDLE')
    return {error:'Select a valid product type.'};
  if (!Number.isInteger(pages) || pages < 1 || pages > 2000)
    return {error:'Enter a whole number of pages from 1 to 2,000.'};
  const data = {
    name, slug, description, kind:kind as 'EBOOK'|'WORKBOOK'|'WORKSHEET'|'BUNDLE',
    ageMin, ageMax, pages, pdfPath, subject:str(form,'subject') || 'General Learning',
    coverUrl:str(form,'coverUrl') || null, featured:form.get('featured') === 'on'
  };
  let previous:string|null=null;
  try {
    await ensureLanguages();
    await ensureLearning();
    const current = id ? await db.product.findUnique({where:{id},select:{previewUrl:true,published:true,pdfPath:true}}) : null;
    const original=str(form,'originalPdfPath') || null;
    if(id && (!current || current.pdfPath!==original))
      return {error:'The saved PDF changed. Reload this product before editing it again.'};
    if(pdfPath!==original || !id) {
      if(original && !pdfPath) return {error:'Upload a replacement PDF first.'};
      if(pdfPath && (!uploadedPdf.test(pdfPath) || !await uploadStore().getMetadata(pdfPath.slice(5))))
        return {error:'The new PDF is unavailable. Upload it again before saving.'};
      previous=current?.pdfPath ?? null;
    }
    if(current?.published && !pdfPath) return {error:'A published book needs a downloadable PDF.'};
    const previewUrl=writeGallery(images,readGallery(current?.previewUrl).sample,form.getAll('generatedImage').map(String));
    if (id) await db.product.update({where:{id,pdfPath:original,published:current?.published},data:{...data,previewUrl,learningInfo:form.has("benefit")?{upsert:{create:learning,update:learning}}:undefined,languageInfo:{upsert:{create:{language},update:{language}}}}});
    else await db.product.create({data:{...data,previewUrl,published:false,learningInfo:{create:learning},languageInfo:{create:{language}}}});
  } catch (err) {
    const code = err instanceof Error && 'code' in err ? String(err.code) : 'unknown';
    if (code === 'P2002') return {error:'The URL slug “'+slug+'” is already in use. Edit the existing book or choose a different URL slug.'};
    if (code === 'P2025') return {error:'This book changed or was removed. Reload the product list before retrying.'};
    console.error('Admin product save failed', {code, operation:id?'update':'create'});
    return {error:'Could not confirm the save. Check the product list in another tab before retrying.'};
  }
  const cleanupWarning=previous ? !(await retirePdf(previous)) : false;
  if(cleanupWarning) console.error('Previous PDF cleanup failed',{id,previous});
  revalidatePath('/admin');
  return {error:'',cleanupWarning};
}
export async function saveCountry(form:FormData){await requireAdmin();const code=z.string().regex(/^[a-z]{2}$/).parse(str(form,'code').toLowerCase());const currency=z.string().regex(/^[a-z]{3}$/).parse(str(form,'currency').toLowerCase());const name=z.string().min(2).max(90).parse(str(form,'name'));await db.country.upsert({where:{code},update:{name,currency,enabled:form.get('enabled')==='on'},create:{code,name,currency,enabled:form.get('enabled')==='on'}});revalidatePath('/admin');redirect('/admin?tab=countries')}
export async function savePrices(form: FormData) {
  try {
    await requireAdmin();
  } catch {
    return {error:'Sign in again as an administrator before saving.'};
  }
  const productId = str(form,'productId');
  const codes = form.getAll('countryCode').map(String);
  if (!productId || !codes.length || new Set(codes).size !== codes.length ||
      codes.some(code => !/^[a-z]{2}$/.test(code))) return {error:'Check the selected countries.'};
  const updates: {countryCode:string;amount:number;compareAt:number|null;enabled:boolean}[] = [];
  for (const countryCode of codes) {
    const raw = str(form,'amount-'+countryCode);
    const compare = str(form,'compareAt-'+countryCode) || '0';
    const valid = (v:string) => /^(?:\d+\.?\d{0,2}|\.\d{1,2})$/.test(v) && Number(v)<=10000;
    const amount = Math.round(Number(raw)*100);
    if (!valid(raw) || (amount<50 && amount!==0) || !valid(compare))
      return {error:countryCode.toUpperCase()+' needs a valid price and optional comparison price, with at most two decimal places.'};
    updates.push({countryCode,amount,compareAt:Math.round(Number(compare)*100)||null,
      enabled:form.get('enabled-'+countryCode)==='on'});
  }
  try {
    await db.$transaction(async tx=>{
      const existing = await tx.productPrice.findMany({where:{productId}});
      for (const row of updates) {
        const {countryCode,...data}=row;
        const current=existing.find(p=>p.countryCode===countryCode);
        if (data.amount===0 && current?.amount!==0) throw new Error('minimum');
        await tx.productPrice.upsert({
          where:{productId_countryCode:{productId,countryCode}},
          update:data,create:{productId,...row}
        });
      }
    });
  } catch {
    return {error:'No prices saved. Check the book and country settings. New prices must be at least 0.50.'};
  }
  revalidatePath('/admin');
  return {error:''};
}

export async function setPublication(form: FormData) {
  await requireAdmin();
  const kind=str(form,'kind');
  const status=str(form,'status');
  const filters=new URLSearchParams();
  const subject=str(form,'subject');
  const query=str(form,'q').slice(0,150);
  if(subject) filters.set('subject',subject);
  if(query) filters.set('q',query);
  const list='/admin?tab=products'
    + (['EBOOK','BUNDLE','ALL'].includes(kind) ? '&kind='+kind : '')
    + (['PUBLISHED','UNPUBLISHED','ALL'].includes(status) ? '&status='+status : '')
    + (filters.toString() ? '&'+filters.toString() : '');
  const id=str(form,'id');
  const action=str(form,'publication');
  if (!id || !['publish','unpublish'].includes(action)) redirect(list+'&notice=failed');
  const published=action==='publish';
  const pricing={
    OR:[
      {prices:{some:{enabled:true,amount:{gt:0}}}},
      {kind:'WORKSHEET' as const,prices:{some:{enabled:true,amount:0}}}
    ]
  };
  let notice='failed';
  try {
    const result=await db.product.updateMany({
      where:{id,published:!published,...(published?{...pricing,AND:[{pdfPath:{not:null}},{pdfPath:{not:''}}]}:{})},
      data:{published}
    });
    notice=result.count ? (published?'published':'unpublished') : 'changed';
    if (published && !result.count && await db.product.findFirst({
      where:{id,published:false,NOT:pricing},select:{id:true}
    })) notice='price-required';
  } catch {
    notice='failed';
  }
  revalidatePath('/admin');
  revalidatePath('/[country]','layout');
  redirect(list+'&notice='+notice+(notice==='price-required'?'&priceId='+encodeURIComponent(id):''));
}
