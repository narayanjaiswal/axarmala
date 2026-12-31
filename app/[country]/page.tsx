import { storefrontAlternates } from '@/lib/storefront-alternates';
import type { Metadata } from 'next';
import Image from 'next/image';
import { Suspense } from 'react';
import { FamilyBenefits } from '@/components/family-benefits';
import {HomeLearning} from '@/components/home-learning';
import {ensureLanguages} from '@/lib/product-language';
import {LearningStyles} from '@/components/learning-styles';
import { ParentInfo } from '@/components/parent-info';
import Link from 'next/link';import { db } from '@/lib/db';import { ProductCard } from '@/components/product-card';import {hasPriceFor,pricesFor} from '@/lib/pricing';
import {Star, TrendingUp, Library} from 'lucide-react';

const clean=(value:string)=>value.trim().replace(/\s+/g,' ');
const key=(value:string)=>clean(value).toLowerCase().replace(/^arts?\s*(?:&|and)\s*crafts?$/, 'art & craft')
  .replace(/^(french|hindi|english)(?: language)?$/, '$1 language')
  .replace(/^(math|mathematics)$/, 'maths');
import {productSubjects as pinned} from '@/lib/product-subjects';

export async function generateMetadata({params}: {
  params: Promise<{country: string}>;
}): Promise<Metadata> {
  const {country} = await params;
  if (!/^[a-z]{2}$/i.test(country)) return {};
  const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://axarmala.com').origin;
  const canonical = origin + '/' + country.toLowerCase();
  const title = 'Printable Activity Books & Free Worksheets for Kids | Axarmala';
  const description = 'Explore printable activity books, digital books and free worksheets for ages 3–10. Practise maths, English, Hindi and more with hands-on activities at home.';
  const images = [{
    url: origin + '/storytime-adventures-banner.png',
    alt: 'Axarmala activity books and worksheets for kids',
  }];
  return {
    title: { absolute: title },
    description,
    alternates: await storefrontAlternates(country),
    openGraph: {
      type: 'website', siteName: 'Axarmala.com', locale: 'en_' + country.toUpperCase(),
      url: canonical, title, description, images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}

export default async function Home({params,searchParams}:{
  params:Promise<{country:string}>;
  searchParams:Promise<{subject?:string;page?:string}>;
}){
  const {country}=await params;
  const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://axarmala.com').origin;
  const website = {
    '@context':'https://schema.org', '@type':'WebSite', name:'Axarmala', url:origin + '/',
    publisher:{'@type':'Organization',name:'Axarmala',url:origin + '/',logo:origin + '/axarmala-logo-hd.webp'},
  };
  return <main><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(website).replace(/</g,'\\u003c')}}/><section className="relative isolate overflow-hidden bg-[#eaf8ff]"><Image fill priority sizes="100vw" src="/storytime-adventures-banner.png" alt="" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full object-cover object-[65%_center]"/><div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#fffaf0]/95 via-[#fffaf0]/80 to-transparent md:via-[#fffaf0]/45"/><div className="section flex min-h-[550px] items-center py-16 md:min-h-[640px] md:py-24"><div className="w-full min-w-0 max-w-2xl"><span className="inline-flex rounded-full bg-white/90 px-5 py-2 text-sm font-bold text-orange shadow-sm">✨ Made for little learners, loved by parents</span><h1 className="mt-6 text-5xl font-black leading-tight text-navy md:text-7xl">Little Minds.<br/><span className="text-orange">Big Discoveries.</span></h1><p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-700">Find a book for your child’s age and interests. Print activities for pencil-and-paper practice or read together online.</p>
<div className="mt-8 flex flex-wrap gap-3"><Link className="btn shadow-lg" href={`/${country}/activity-books`}>Shop Activity Books →</Link><Link className="btn-secondary bg-white/90" href={`/${country}/free-worksheets`}>Try Free Worksheets</Link></div></div></div></section>
<FamilyBenefits/>
<LearningStyles country={country}/>

<Suspense fallback={<div className="section min-h-screen" role="status">Loading books…</div>}>
  <Catalogue country={country} searchParams={searchParams}/>
</Suspense>
<ParentInfo country={country}/><HomeLearning country={country}/></main>}


async function Catalogue({country, searchParams}:{
  country:string;
  searchParams:Promise<{subject?:string;page?:string}>;
}){
  const search=await searchParams;
  const since=new Date(Date.now()-7*24*60*60*1000);
  await ensureLanguages();
  const books=await db.product.findMany({
    where:{published:true,kind:{in:['EBOOK','WORKBOOK']},...hasPriceFor(country)},
    select:{
      id:true, slug:true, name:true, kind:true, subject:true, description:true,
      ageMin:true, ageMax:true, pages:true, coverUrl:true, pdfPath:true,
      ...pricesFor(country),
      languageInfo:{select:{language:true}},
      _count:{select:{orderItems:{where:{amount:{gt:0},order:{status:'PAID',paidAt:{gte:since}}}}}}
    },
    orderBy:[{featured:'desc'},{createdAt:'desc'},{id:'asc'}]
  });
  const weekly=books.filter(b=>b._count.orderItems>0)
    .sort((a,b)=>b._count.orderItems-a._count.orderItems).slice(0,6);
  const trending=[...weekly];
  if(weekly.length<6){
    const others=books.filter(book=>!weekly.includes(book));
    // Leave up to three recommendations for the separate picks section.
    const start=Math.min(3,Math.max(0,books.length-6));
    trending.push(...others.slice(start,start+6-weekly.length));
  }
  const picks=books.filter(book=>!trending.includes(book)).slice(0,3);
  if(picks.length<3) picks.push(...trending.slice(0,3-picks.length));
  const subjects=new Map<string,string>();
  for(const book of books){
    const subject=clean(book.subject);
    if(subject&&!subjects.has(key(subject))) subjects.set(key(subject),subject);
  }
  const filters=Array.from(subjects.values())
    .filter(subject=>!pinned.some(label=>key(label)===key(subject)))
    .sort((a,b)=>a.localeCompare(b));
  for(const label of pinned) subjects.set(key(label),label);
  const selected=typeof search.subject==='string'?subjects.get(key(search.subject)):undefined;
  const matches=selected?books.filter(b=>key(b.subject)===key(selected) ||
    (selected.endsWith(' Language') && key(b.languageInfo?.language || 'English')===key(selected)) ||
    (selected==='Art & Craft' && /\b(?:crafts?|origami|scissor skills|cut and paste)\b/i.test(b.name))):books;
  const pages=Math.ceil(matches.length/9);
  const page=Math.max(1,Math.min(pages,Math.floor(Number(search.page)||1)));
  function href(subject?:string,n=1){
    const query=new URLSearchParams();
    if(subject) query.set('subject',subject);
    if(n>1) query.set('page',String(n));
    return '/'+country+(query.size?'?'+query.toString():'')+'#workbooks';
  }
  function grid(items:typeof books){
    return <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(book=><ProductCard key={book.id} product={book} country={country}/>)}
    </div>;
  }
  return <>
<section className="section" aria-labelledby="picked">
  <h2 id="picked" className="flex items-center gap-3 text-3xl font-black text-navy md:text-4xl">
    <Star aria-hidden className="h-11 w-11 shrink-0 rounded-2xl bg-amber-100 p-2 text-amber-700" />Picked for your kid
  </h2>
  <p className="mb-6 mt-2 text-slate-600">Our picks for your next activity together. Check the age range and peek inside before you choose.</p>
  {picks.length?grid(picks):<Link className="btn" href={`/${country}/free-worksheets`}>Try a free worksheet</Link>}
</section>
<section className="bg-gradient-to-br from-orange-50 to-amber-50" aria-labelledby="trending">
  <div className="section">
    <h2 id="trending" className="flex items-center gap-3 text-3xl font-black text-navy md:text-4xl">
      <TrendingUp aria-hidden className="h-11 w-11 shrink-0 rounded-2xl bg-orange-100 p-2 text-orange-800" />Trending this week
    </h2>
    {trending.length?<>
      <p className="mb-6 mt-2 text-slate-700">{weekly.length===0
        ? 'While we wait for this week’s favourites, explore our recommendations.'
        : weekly.length===trending.length
          ? 'See which books families bought most often in the past seven days.'
          : <>The first {weekly.length===1?'book was':''+weekly.length+' books were'} bought by families in the past seven days. The rest are our recommendations.</>}</p>
      {grid(trending)}
    </>:<p className="mt-3 text-slate-700">This week’s favourites haven’t emerged yet. <a className="font-bold text-teal-800 underline" href="#workbooks">Explore workbooks by subject</a></p>}
  </div>
</section>
<section id="workbooks" aria-labelledby="all-books" className="section scroll-mt-6">
  <h2 id="all-books" className="flex items-center gap-3 text-3xl font-black text-navy md:text-4xl">
    <Library aria-hidden className="h-11 w-11 shrink-0 rounded-2xl bg-teal-100 p-2 text-teal-800" />All Workbooks
  </h2>
  <p className="mt-2 text-slate-600">Choose a subject your child loves or find a new skill to practise at home.</p>
  <nav aria-label="Filter workbooks by subject" className="my-6 flex flex-wrap gap-2">
    {[undefined,...pinned,...filters].map(subject=>
      <Link key={subject||''} prefetch={false} href={href(subject)}
        aria-current={subject===selected?'true':undefined}
        className={'inline-flex min-h-11 max-w-full items-center rounded-full border px-4 py-2 text-sm font-bold [overflow-wrap:anywhere] '+(subject===selected?'border-teal-800 bg-teal-800 text-white':'border-teal-200 bg-white text-teal-900 hover:bg-teal-50')}>
        {subject||'All Subjects'}
      </Link>)}
  </nav>
  {matches.length?grid(matches.slice((page-1)*9,page*9)):<p>{selected ? <>No workbooks are available for {selected} yet. <Link href={href()} className="font-bold text-teal-800 underline">Show all workbooks</Link></> : 'New workbooks are coming soon.'}</p>}
  {pages>1&&<nav aria-label="Workbook pages" className="mt-7 flex flex-wrap items-center justify-center gap-4">
    {page>1&&<Link className="btn-secondary" href={href(selected,page-1)}>← Previous</Link>}
    <span>Page {page} of {pages}</span>
    {page<pages&&<Link className="btn-secondary" href={href(selected,page+1)}>Next →</Link>}
  </nav>}
</section>
  </>;
}
