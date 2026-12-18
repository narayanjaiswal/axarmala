import {freeWorksheets} from '@/lib/free-worksheets';
import { productPath, productSection } from '@/lib/product-path';
import { getUser } from '@/lib/auth';
import { BookGallery } from '@/components/book-gallery';
import {readGallery} from '@/lib/product-gallery';
import { cache } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import { ProductActions } from '@/components/product-actions';
import { db } from '@/lib/db';
import { ProductPrice } from '@/components/product-price';
import { pickPrice, pricesFor } from '@/lib/pricing';

export type Props = {searchParams:Promise<Record<string,string|string[]|undefined>>;params:Promise<{country:string;slug:string}>};
const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://axarmala.com';
const details = cache(async (country:string,slug:string,preview:boolean) => {
  const sheet=freeWorksheets(country).find(item=>item.slug===slug);
  const p = sheet ?? await db.product.findUnique({where:{slug},include:pricesFor(country)});
  if (!p || (!p.published && (!preview || !(await getUser())?.isAdmin))) notFound();
  const price = pickPrice<{countryCode:string;amount:number;compareAt:number|null;country:{currency:string}}>(p.prices,country);
  const url = new URL(productPath(country,p),base).href;
  const image = p.coverUrl ? new URL(p.coverUrl,base).href : undefined;
  const format = {EBOOK:'E-book',WORKBOOK:'Workbook',WORKSHEET:'Worksheet',BUNDLE:'Book bundle'}[p.kind];
  const ages = 'Ages '+p.ageMin+'–'+p.ageMax;
  const title = p.name+' | Printable '+format+' for '+ages;
  const summary = format+' · '+ages+' · '+p.pages+(p.pages===1?' page. ':' pages. ')+p.description.replace(/\s+/g,' ').trim();
  const description = summary.length > 160 ? summary.slice(0,157).replace(/\s+\S*$/,'')+'…' : summary;
  return {sheet,p,price,url,image,format,ages,title,description};
});

export async function generateMetadata({params,searchParams}:Props) {
  const {country,slug} = await params;
  const {title,description,url,image,p} = await details(country,slug,(await searchParams).preview==='1');
  if(!p.published) return {title:'Draft preview',robots:{index:false,follow:false}};
  const images = image ? [{url:image,alt:p.name+' cover'}] : [];
  return {title,description,alternates:{canonical:url},
    openGraph:{title,description,url,images,siteName:'Axarmala'},
    twitter:{card:'summary_large_image' as const,title,description,images}};
}

export default async function ProductDetail({params,searchParams,section}:Props & {section:string}) {
  const {country,slug} = await params;
  const {sheet,p,price,url,image,format,ages,description} = await details(country,slug,(await searchParams).preview==='1');
  if (section !== productSection(p.kind)) {
    const query = new URLSearchParams();
    for (const [key,value] of Object.entries(await searchParams)) {
      if (Array.isArray(value)) value.forEach(item => query.append(key,item));
      else if (value !== undefined) query.append(key,value);
    }
    permanentRedirect(productPath(country,p) + (query.size ? '?' + query.toString() : ''));
  }
  const gallery=readGallery(p.previewUrl);
  const available = !!p.pdfPath && !!price && price.amount > 0;
  const currency = price?.country.currency.toUpperCase();
  const schema = {
    '@context':'https://schema.org','@type':'Product',name:p.name,sku:p.id,
    url,image,description,category:format,brand:{'@type':'Brand',name:'Axarmala'},
    offers:available && price ? {'@type':'Offer',url,priceCurrency:currency,
      price:(price.amount/100).toFixed(2),availability:'https://schema.org/InStock'} : undefined
  };
  return <main className="section min-h-[75vh]">
    {p.published && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>}
    {!p.published && <p className="mb-5 rounded-xl bg-amber-100 p-4 font-bold">Admin preview · Draft · Checkout disabled</p>}
    <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap gap-3 text-sm font-bold">
      <Link href={'/'+country}>Home</Link> ›
      <Link href={'/'+country+'/shop'+(sheet?'?kind=FREE':p.kind==='EBOOK'?'?kind=BOOKS':'')}>{sheet?'Free Worksheets':p.kind==='EBOOK'?'All Books':'Shop'}</Link> ›
      <span aria-current="page" className="break-words text-slate-600">{p.name}</span>
    </nav>
    <article className="grid items-start gap-8 lg:grid-cols-2 lg:gap-14">
      <div className="mx-auto w-full min-w-0 max-w-xl rounded-2xl bg-gradient-to-br from-sky-100 via-emerald-50 to-amber-100 pb-6 text-center lg:max-w-none">
        <BookGallery key={p.id} name={p.name} cover={p.coverUrl} images={gallery.images}/>
        {gallery.sample && <a className="btn-secondary mt-7" href={gallery.sample} target="_blank" rel="noreferrer">Preview sample pages</a>}
      </div>
      <div className="min-w-0">
        <p className="font-extrabold text-teal-800">{p.subject} · {format}</p>
        <h1 className="my-4 break-words text-4xl font-extrabold leading-tight md:text-5xl">{p.name}</h1>
        <div className="mb-5"><ProductPrice price={price} country={country}/></div>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="pill bg-sky-100">{ages}</span>
          <span className="pill bg-amber-100">{p.pages===1?'1 page':p.pages+' pages'}</span>
          <span className="pill bg-emerald-100">{sheet?'A4 · PNG & PDF':'Printable PDF'}</span>
        </div>
        <h2 className="mt-6 text-2xl font-bold">About this {format.toLowerCase()}</h2>
        <p className="mt-3 whitespace-pre-line break-words text-lg leading-relaxed text-slate-700">{p.description}</p>
        <p className="mt-5 font-semibold">Digital download only. No physical item will be shipped.</p>
        <fieldset disabled={!p.published} className="card min-w-0 mt-6 p-5">
          {sheet ? <>
            <p className="mb-4 font-bold text-teal-800">Free download · No sign-in required</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <a className="btn-secondary text-center" href={sheet.coverUrl} download={sheet.slug+'.png'}>Download as Image</a>
              <a className="btn text-center" href={sheet.file} download={sheet.slug+'.pdf'}>Download as PDF</a>
            </div>
          </> : available && price && currency ? <>
            <ProductActions id={p.id} country={country} returnPath={productPath(country,p)} ready priced/>
            <p className="mt-4 text-sm text-slate-600">Pay securely with Stripe. Find your PDF in My downloads after payment is confirmed.</p>
          </> : price?.amount === 0 ? <p>Free · Paid checkout does not apply.</p> :
            <ProductActions id={p.id} country={country} returnPath={productPath(country,p)} ready={false} priced={!!price}/>}
        </fieldset>
      </div>
    </article>
  </main>;
}
