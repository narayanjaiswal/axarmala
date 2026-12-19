'use server';
import {ensureLanguages} from '@/lib/product-language';


import {createHash,randomUUID} from 'node:crypto';
import {PDFDocument} from 'pdf-lib';
import {revalidatePath} from 'next/cache';
import {requireAdmin} from '@/lib/auth';
import {db} from '@/lib/db';
import {uploadStore} from '@/lib/uploads';
import {ageRanges} from '@/lib/age-ranges';
import {isGalleryImage,writeGallery} from '@/lib/product-gallery';

export async function generateBundle(form:FormData) {
  await requireAdmin();
  const ids=[...new Set(form.getAll('book').map(String))].sort();
  const discount=Number(form.get('discount'));
  if(ids.length<2 || ids.length>6 || !Number.isInteger(discount) || discount<0 || discount>90)
    return {error:'Select 2–6 books and enter a discount from 0 to 90%.'};
  await ensureLanguages();
  const books=await db.product.findMany({
    where:{id:{in:ids},kind:{in:['EBOOK','WORKBOOK']},published:true},
    include:{languageInfo:true,prices:{where:{enabled:true,amount:{gt:0},country:{enabled:true}}}},
    orderBy:{name:'asc'}
  });
  if(books.length!==ids.length || books.some(b=>!b.pdfPath?.startsWith('blob:pdf/')))
    return {error:'Select published books with uploaded PDFs.'};
  const ageMin=Math.max(...books.map(b=>b.ageMin));
  const ageMax=Math.min(...books.map(b=>b.ageMax));
  if(!ageRanges.includes(ageMin+'-'+ageMax))
    return {error:'Choose books with a shared age range.'};
  const prices=books[0].prices.flatMap(({countryCode})=>{
    const amounts=books.map(b=>b.prices.find(p=>p.countryCode===countryCode)?.amount);
    if(amounts.some(a=>!a)) return [];
    const total=amounts.reduce<number>((sum,a)=>sum+(a??0),0);
    const amount=Math.round(total*(100-discount)/100);
    return amount<50 || total>1000000 ? [] : [{countryCode,amount,compareAt:amount<total?total:null,enabled:true}];
  });
  if(!prices.length) return {error:'No shared valid prices. Check each book’s enabled country prices or lower the discount.'};
  const languages=new Set(books.map(b=>b.languageInfo?.language||'English'));
  const language=languages.size===1?[...languages][0]:'Multilingual';
  const names=books.map(b=>b.name);
  const title=names.join(' + ')+' Bundle';
  const name=title.length<=150?title:books.length+'-Book Learning Bundle for Ages '+ageMin+'–'+ageMax;
  const signature=createHash('sha256').update(JSON.stringify(ids)).digest('hex').slice(0,12);
  const slug='bundle-'+signature;
  if(await db.product.findUnique({where:{slug}})) return {error:'These books are already bundled. Review the existing bundle below.'};
  const store=uploadStore();
  const key='pdf/'+randomUUID()+'.pdf';
  try {
    const pdf=await PDFDocument.create();
    pdf.setTitle(name);
    let bytes=0;
    for(const book of books){
      const file=await store.get(book.pdfPath!.slice(5),{type:'arrayBuffer'});
      if(!file) return {error:'Could not read '+book.name+'. Check its PDF.'};
      bytes+=file.byteLength;
      if(bytes>60*1024*1024) return {error:'Source PDFs exceed 60 MB. Select fewer books.'};
      const source=await PDFDocument.load(file);
      if(pdf.getPageCount()+source.getPageCount()>2000) return {error:'Choose fewer books to stay within 2,000 pages.'};
      for(const page of await pdf.copyPages(source,source.getPageIndices())) pdf.addPage(page);
    }
    const pages=pdf.getPageCount();
    const data=await pdf.save();
    if(data.byteLength>30*1024*1024) return {error:'Combined PDF exceeds 30 MB. Choose fewer books.'};
    const covers=books.map(b=>b.coverUrl).filter(isGalleryImage);
    await store.set(key,new Uint8Array(data).buffer);
    await db.product.create({data:{
      kind:'BUNDLE',languageInfo:{create:{language}},published:false,featured:false,name,slug,ageMin,ageMax,pages,
      subject:books.every(b=>b.subject===books[0].subject)?books[0].subject:'General Learning',
      description:'Download '+books.length+' printable books in one '+pages+'-page PDF. Includes '+names.join(' • ')+'.',
      pdfPath:'blob:'+key,coverUrl:covers[0]??books[0].coverUrl,previewUrl:writeGallery(covers.slice(1),null),
      prices:{create:prices}
    }});
  } catch {
    try {
      if(!await db.product.findFirst({where:{pdfPath:'blob:'+key}})) await store.delete(key);
    } catch {console.error('Check bundle storage',key);}
    return {error:'Could not confirm the draft. Check the bundle list and the source PDFs before retrying.'};
  }
  revalidatePath('/admin');
  return {error:'',message:name+' saved as a draft with '+prices.length+' country prices.'};
}
