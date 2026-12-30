import { storefrontAlternates } from '@/lib/storefront-alternates';
import {HomeLearning} from '@/components/home-learning';
import {productSubjects} from '@/lib/product-subjects';
import {CollectionIntro} from '@/components/collection-intro';
import { HeaderSearch } from '@/components/header-search';
import {storeFilters} from '@/lib/store-filters';
import {freeWorksheets} from '@/lib/free-worksheets';
import { db } from '@/lib/db';
import { searchWhere } from '@/lib/search';
import { pickPrice, pricesFor } from '@/lib/pricing';
import {ProductCard} from '@/components/product-card';import {searchProducts} from '@/lib/search';
const formatOrder = { EBOOK: 0, WORKBOOK: 1, BUNDLE: 2, WORKSHEET: 3 };
const KIND_LABEL:Record<string,string>={EBOOK:'E-books',WORKSHEET:'Worksheets',WORKBOOK:'Workbooks',BUNDLE:'Bundled Books',BOOKS:'Activity Books',FREE:'Free Worksheets'};
export async function generateMetadata({params, searchParams}: {
  params: Promise<{country:string}>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  if (query.q || query.subject || query.language || query.page || query.preview) return {};
  const kind = query.kind;
  if (kind && (typeof kind !== 'string' || !['BOOKS', 'BUNDLE', 'FREE'].includes(kind))) return {};
  const path = kind ? '/shop?kind=' + kind : '/shop';
  return { alternates: await storefrontAlternates((await params).country, path) };
}

export default async function Shop({params,searchParams}:{params:Promise<{country:string}>,searchParams:Promise<{kind?:string;q?:string;subject?:string;language?:string}>}){const {country}=await params;const {kind,q,subject='',language=''}=await searchParams;
const query=typeof q==='string'?q.trim().slice(0,100):'';
const filters=await storeFilters(country);
const results = kind === 'BOOKS'
  ? await db.product.findMany({
      where: {
        published: true,
        kind: 'EBOOK',
        ...(query ? searchWhere(query.slice(0, 100)) : {}),
      },
      include: pricesFor(country),
      orderBy: { createdAt: 'desc' },
    })
  : await searchProducts(country, { q: query, kind: kind === 'FREE' ? 'WORKSHEET' : kind });
const extras=(!kind||kind==='FREE'||kind==='WORKSHEET')?freeWorksheets(country,query):[];
const products = [...extras,...(kind === 'FREE'
  ? results.filter(p => pickPrice(p.prices, country)?.amount === 0)
  : results).filter(p=>!extras.some(sheet=>sheet.slug===p.slug))]
  .filter(p=>filters.matches(p.id,typeof subject==='string'?subject:'',typeof language==='string'?language:''))
  .sort((a, b) => formatOrder[a.kind] - formatOrder[b.kind]);
const kindLabel=kind&&KIND_LABEL[kind];return <><main className="section [overflow-wrap:anywhere] min-h-[70vh]">{!query && (kind==='BOOKS'||kind==='BUNDLE'||kind==='FREE') ? <CollectionIntro country={country} kind={kind}/> : <><p className="font-bold uppercase tracking-widest text-orange">Browse our collection</p><h1 className="mt-2 text-5xl font-black text-navy">{query?<>Results for “{query}”</>:kindLabel || 'Learning materials'}</h1><p className="mt-4 text-slate-600">{kind==='FREE'?'Choose a worksheet to download a free image or printable PDF.':'Discover fun, printable activities for little explorers.'}</p></>}
<HeaderSearch query={query} country={country} subjects={kind==='BOOKS'||kind==='EBOOK'?productSubjects:filters.subjects} languages={filters.languages} kind={kind} subject={subject} language={language}/>
{query && <p className="mt-6 text-sm font-semibold text-slate-500" role="status">{products.length} {products.length===1?'item':'items'}{kindLabel?` in ${kindLabel}`:''} matching “{query}”</p>}
{products.length?<div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{products.map(p => <ProductCard country={country} key={p.id} product={p}/>)}</div>:<div className="card mt-6 p-12 text-center text-slate-500">{query||subject||language?<><div className="text-5xl" aria-hidden="true">🔍</div><p className="mt-3 text-xl font-bold text-navy">No learning materials match these filters.</p><p className="mt-2">Choose another subject, language or format and search again.</p><a href={`/${country}/shop`} className="btn mt-6">Browse all materials</a></>:'No matching products available in this country yet.'}</div>}</main><HomeLearning country={country}/></>}
