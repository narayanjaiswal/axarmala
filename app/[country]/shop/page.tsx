import Link from 'next/link';
import { db } from '@/lib/db';
import { searchWhere } from '@/lib/search';
import { pickPrice, pricesFor } from '@/lib/pricing';
import {ProductCard} from '@/components/product-card';import {searchProducts,PRODUCT_KINDS} from '@/lib/search';
const KIND_LABEL:Record<string,string>={EBOOK:'E-books',WORKSHEET:'Worksheets',WORKBOOK:'Workbooks',BUNDLE:'Bundled Books',BOOKS:'All Books',FREE:'Free Worksheets'};
export default async function Shop({params,searchParams}:{params:Promise<{country:string}>,searchParams:Promise<{kind?:string;q?:string}>}){const {country}=await params;const {kind,q}=await searchParams;const query=q?.trim()||'';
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
const products = kind === 'FREE'
  ? results.filter(p => pickPrice(p.prices, country)?.amount === 0)
  : results;
const kindLabel=kind&&KIND_LABEL[kind];return <main className="section min-h-[70vh]"><p className="font-bold uppercase tracking-widest text-orange">Browse our collection</p><h1 className="mt-2 text-5xl font-black text-navy">{query?<>Results for “{query}”</>:kindLabel || 'Learning materials'}</h1><p className="mt-4 text-slate-600">Discover fun, printable activities for little explorers aged 3–6.</p><form role="search" aria-label="Filter learning materials" className="my-9 flex flex-wrap gap-3"><label className="sr-only" htmlFor="shop-q">Search learning materials</label><input id="shop-q" type="search" className="input max-w-sm" name="q" placeholder="Search learning materials…" defaultValue={query}/><label className="sr-only" htmlFor="shop-kind">Format</label><select id="shop-kind" name="kind" defaultValue={kind||''} className="input max-w-xs"><option value="">All formats</option><option value="BOOKS">All Books</option><option value="FREE">Free Worksheets</option>{PRODUCT_KINDS.map(k=><option key={k} value={k}>{k.replace('_',' ')}</option>)}</select><button className="btn">Search</button></form><p className="mb-6 text-sm font-semibold text-slate-500" role="status">{products.length} {products.length===1?'item':'items'}{kindLabel?` in ${kindLabel}`:''}{query?` matching “${query}”`:''}</p>{products.length?<div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">{products.map(p => pickPrice(p.prices, country)
  ? <ProductCard country={country} key={p.id} product={p}/>
  : <article key={p.id} className="card overflow-hidden">
      {p.coverUrl && <img src={p.coverUrl} alt="" className="aspect-[4/3] w-full bg-cream object-contain" />}
      <div className="p-6">
        <p className="text-sm font-bold text-orange">E-book</p>
        <h2 className="mt-2 text-xl font-extrabold text-navy"><Link href={`/${country}/products/${p.slug}`} className="hover:underline">{p.name}</Link></h2>
        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{p.description}</p>
        <p className="mt-5 font-semibold text-slate-600">Currently unavailable for purchase in your country.</p>
      </div>
    </article>
)}</div>:<div className="card p-12 text-center text-slate-500">{query?<><div className="text-5xl" aria-hidden="true">🔍</div><p className="mt-3 text-xl font-bold text-navy">No learning materials match “{query}”.</p><p className="mt-2">Try a different word, such as a topic, “worksheet” or “e-book”.</p><a href={`/${country}/shop`} className="btn mt-6">Browse all materials</a></>:'No matching products available in this country yet.'}</div>}</main>}
