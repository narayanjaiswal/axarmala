import { cache } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { db } from '@/lib/db';
import { money } from '@/lib/countries';
import { Checkout } from '@/components/cart';
import { updateCart } from '@/lib/cart';
import { pickPrice, pricesFor } from '@/lib/pricing';

type Props = {params:Promise<{country:string;slug:string}>};
const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://axarmala.com';
const details = cache(async (country:string,slug:string) => {
  const p = await db.product.findUnique({where:{slug},include:pricesFor(country)});
  if (!p?.published) notFound();
  const price = pickPrice(p.prices,country);
  const url = new URL('/'+country+'/products/'+encodeURIComponent(slug),base).href;
  const image = p.coverUrl ? new URL(p.coverUrl,base).href : undefined;
  const format = {EBOOK:'E-book',WORKBOOK:'Workbook',WORKSHEET:'Worksheet',BUNDLE:'Book bundle'}[p.kind];
  const ages = 'Ages '+p.ageMin+'–'+p.ageMax;
  const title = p.name+' | Printable '+format+' for '+ages;
  const summary = format+' · '+ages+' · '+p.pages+' pages. '+p.description.replace(/\s+/g,' ').trim();
  const description = summary.length > 160 ? summary.slice(0,157).replace(/\s+\S*$/,'')+'…' : summary;
  return {p,price,url,image,format,ages,title,description};
});

export async function generateMetadata({params}:Props) {
  const {country,slug} = await params;
  const {title,description,url,image,p} = await details(country,slug);
  const images = image ? [{url:image,alt:p.name+' cover'}] : [];
  return {title,description,alternates:{canonical:url},
    openGraph:{title,description,url,images,siteName:'Axarmala'},
    twitter:{card:'summary_large_image' as const,title,description,images}};
}

export default async function ProductDetail({params}:Props) {
  const {country,slug} = await params;
  const {p,price,url,image,format,ages,description} = await details(country,slug);
  const available = !!p.pdfPath && !!price && price.amount > 0;
  const currency = price?.country.currency.toUpperCase();
  const schema = {
    '@context':'https://schema.org','@type':'Product',name:p.name,sku:p.id,
    url,image,description,category:format,brand:{'@type':'Brand',name:'Axarmala'},
    offers:available && price ? {'@type':'Offer',url,priceCurrency:currency,
      price:(price.amount/100).toFixed(2),availability:'https://schema.org/InStock'} : undefined
  };
  return <main className="section min-h-[75vh]">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>
    <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap gap-3 text-sm font-bold">
      <Link href={'/'+country}>Home</Link> ›
      <Link href={'/'+country+'/shop'+(p.kind==='EBOOK'?'?kind=BOOKS':'')}>{p.kind==='EBOOK'?'All Books':'Shop'}</Link> ›
      <span aria-current="page" className="break-words text-slate-600">{p.name}</span>
    </nav>
    <article className="grid items-start gap-8 lg:grid-cols-2 lg:gap-14">
      <div className="rounded-[2rem] bg-gradient-to-br from-sky-100 via-emerald-50 to-amber-100 p-6 text-center md:p-10">
        {p.coverUrl ? <img src={p.coverUrl} alt={p.name+' cover'} fetchPriority="high" className="mx-auto max-h-[540px] rounded-xl shadow-xl"/> :
          <div className="py-16 text-7xl" aria-hidden>📚</div>}
        {p.previewUrl && <a className="btn-secondary mt-7" href={p.previewUrl} target="_blank" rel="noreferrer">Preview sample pages</a>}
      </div>
      <div className="min-w-0">
        <p className="font-extrabold text-teal-800">{p.subject} · {format}</p>
        <h1 className="my-4 break-words text-4xl font-extrabold leading-tight md:text-5xl">{p.name}</h1>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="pill bg-sky-100">{ages}</span>
          <span className="pill bg-amber-100">{p.pages} pages</span>
          <span className="pill bg-emerald-100">Printable PDF</span>
        </div>
        <div className="card my-6 p-5">
          {available && price && currency ? <>
            <p className="mb-4 text-3xl font-extrabold">{money(price.amount,currency,country)} <small className="text-base">{currency}</small>
              {price.compareAt && price.compareAt > price.amount ? <del className="ml-3 text-lg text-slate-500">{money(price.compareAt,currency,country)}</del> : null}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <form action={updateCart.bind(null,p.id,true)} className="flex-1">
                <button className="btn-secondary w-full gap-2"><ShoppingCart size={19} aria-hidden/>Add to Cart</button>
              </form>
              <Checkout country={country} ids={[p.id]} label="Buy Now"/>
            </div>
            <p className="mt-4 text-sm text-slate-600">Sign in to pay with Stripe. Find your PDF in My downloads after payment is confirmed.</p>
          </> : <p>{price?.amount === 0 ? 'Free · Paid checkout does not apply.' : 'Currently unavailable for purchase in your country.'}</p>}
        </div>
        <h2 className="text-2xl font-bold">About this {format.toLowerCase()}</h2>
        <p className="mt-3 whitespace-pre-line break-words text-lg leading-relaxed text-slate-700">{p.description}</p>
        <p className="mt-5 font-semibold">Digital download only. No physical item will be shipped.</p>
      </div>
    </article>
  </main>;
}
