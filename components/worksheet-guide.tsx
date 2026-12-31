import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { guides, matchesGuide } from '@/lib/worksheet-guides';
import { storefrontAlternates } from '@/lib/storefront-alternates';
import { freeWorksheets } from '@/lib/free-worksheets';
import { searchProducts } from '@/lib/search';
import { pickPrice } from '@/lib/pricing';
import { ProductCard } from './product-card';
import { PrintActivity } from './print-activity';
import { HomeLearning } from './home-learning';

export type GuideProps = {params:Promise<{country:string}>};
async function resolveGuide(props:GuideProps, path:string) {
  const {country} = await props.params;
  const guide = guides.find(g=>g.path===path);
  if (!guide || (guide.group==='india' && country!=='in')) notFound();
  return {country,guide};
}

export async function guideMetadata(props:GuideProps, path:string):Promise<Metadata> {
  const {country,guide} = await resolveGuide(props,path);
  const regional = await storefrontAlternates(country,'/'+path);
  const alternates = guide.group==='india' ? {canonical:regional?.canonical} : regional;
  const title = guide.title+' | Axarmala';
  return {title:{absolute:title},description:guide.intro,alternates,
    openGraph:{type:'website',title,description:guide.intro,url:alternates?.canonical}};
}

export async function WorksheetGuide({params,path}:GuideProps & {path:string}) {
  const {country,guide:g} = await resolveGuide({params},path);
  const home = '/'+country;
  const [results,books] = await Promise.all([
    searchProducts(country,{kind:'WORKSHEET'}),
    path==='activities-for-5-year-olds' ? searchProducts(country,{kind:'EBOOK'}) : Promise.resolve([]),
  ]);
  const builtIn = freeWorksheets(country);
  const reserved = new Set(builtIn.map(p=>p.slug));
  const sheets = [...builtIn,...results.filter(p=>!reserved.has(p.slug) && pickPrice(p.prices,country)?.amount===0)]
    .filter(p=>matchesGuide(g,p));
  const related = books.filter(p=>matchesGuide(g,p)).slice(0,6);
  const grid = 'mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3';
  return <><main className="section text-navy">
    <style>{`
      @media print {
        @page { size: 18.5cm 25cm; margin: 1.4cm; }
        body:has(#practice-page) :is(header,footer,aside),
        body:has(#practice-page) main > :not(#practice-page),
        body:has(#practice-page) main ~ *, #practice-page button {display:none!important}
        body:has(#practice-page) main, #practice-page {margin:0!important;padding:0!important;border:none!important}
        #practice-page {background:white!important;color:black!important}
        #practice-page h2 {font-size:20pt}
        #practice-page .work-space {height:7cm}
      }
    `}</style>
    <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm font-bold text-teal-800">
      <Link href={home}>Home</Link> › <Link href={home+'/free-worksheets'}>Free Worksheets</Link> › <span aria-current="page">{g.label}</span>
    </nav>
    <h1 className="mt-5 text-3xl font-black sm:text-5xl">{g.title}</h1>
    <p className="mt-4 max-w-2xl text-lg text-slate-600">{g.intro}</p>
    <section id="practice-page" className="mt-8 rounded-3xl border border-teal-100 bg-teal-50 p-5 sm:p-8">
      <p className="font-bold text-teal-800">Axarmala.com · Free printable activity · {g.label}</p>
      <h2 className="mt-3 text-3xl font-black">{g.activity}</h2>
      <p className="mt-4 text-lg">{g.instruction}</p>
      <p className="my-5 whitespace-pre-wrap rounded-2xl bg-white p-4 text-xl font-bold leading-loose sm:text-2xl">{g.exercise}</p>
      <p className="whitespace-pre-wrap text-lg">{g.finish}</p>
      <div className="work-space mt-4 hidden rounded-xl border border-slate-400 print:block"/>
      <PrintActivity/>
    </section>
    {sheets.length>0 && <section className="mt-10"><h2 className="text-2xl font-black">Free worksheets to download</h2>
      <div className={grid}>{sheets.map(p=><ProductCard key={p.id} product={p} country={country}/>)}</div></section>}
    {related.length>0 && <section className="mt-10"><h2 className="text-2xl font-black">Activity books for age 5</h2>
      <div className={grid}>{related.map(p=><ProductCard key={p.id} product={p} country={country}/>)}</div></section>}
    <nav aria-label="More activities" className="mt-10 flex flex-wrap gap-4">
      <Link className="btn-secondary" href={home+'/free-worksheets'}>All free worksheets</Link>
      <Link className="btn-secondary" href="/doodlesprout">Make a tracing worksheet</Link>
    </nav>
  </main><HomeLearning country={country}/></>;
}
