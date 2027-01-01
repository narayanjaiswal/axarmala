import { PasswordReset } from '@/components/password-reset';
import {productSubjects} from '@/lib/product-subjects';
import {access} from '@/lib/digital';import {labels} from '@/lib/formats';
import {DigitalPrices} from './digital-prices';
import {ensureLearning} from '@/lib/product-learning';
import {ensureLanguages} from '@/lib/product-language';
import {recentDownloads} from '@/lib/worksheet-access';
import {BundleBuilder} from './bundle-builder';
import { productPath } from '@/lib/product-path';
import {resolveStoreCountry} from '@/lib/store-country';
import Link from 'next/link';import {redirect} from 'next/navigation';import {getUser} from '@/lib/auth';import {db} from '@/lib/db';import {money} from '@/lib/countries';import {BookPrices} from './book-prices';import {saveCountry,setPublication} from './actions';import {AdminProductForm} from '@/components/admin-product-form';import {Logout} from '@/components/logout';
export default async function Admin({searchParams}:{searchParams:Promise<{tab?:string;edit?:string;notice?:string;kind?:string;status?:string;subject?:string;q?:string;priceId?:string}>}){const user=await getUser();if(!user?.isAdmin)redirect('/login');const {tab:section='overview',edit,notice,priceId,kind='EBOOK',status='UNPUBLISHED',subject:rawSubject,q:rawQuery}=await searchParams;const tab=section==='products'&&edit?'upload':section;const bundles=tab==='bundles';const country=bundles||tab==='products'?await resolveStoreCountry():'';
await ensureLanguages();
    await ensureLearning();
const [countries,products,orders]=await Promise.all([db.country.findMany({orderBy:{name:'asc'}}),db.product.findMany({include:{prices:true,languageInfo:true,learningInfo:true},orderBy:{createdAt:'desc'}}),db.order.findMany({include:{items:{include:{product:{select:{kind:true}}}}},orderBy:{createdAt:'desc'},take:100})]);const downloads=tab==='orders'?await recentDownloads().catch(()=>null):[];
const productKind=bundles?'BUNDLE':tab==='products'&&(kind==='EBOOK'||kind==='BUNDLE')?kind:'';
const publication=tab==='products' && (status==='PUBLISHED'||status==='UNPUBLISHED') ? status : '';
const query=tab==='products' && typeof rawQuery==='string' ? rawQuery.trim().slice(0,150) : '';
const subject=tab==='products' && typeof rawSubject==='string' ? rawSubject.trim() : '';
const subjects=Array.from(new Set([...productSubjects,...products.map(p=>p.subject.trim()),subject].filter(Boolean)));
const terms=query.toLowerCase().split(/\s+/).filter(Boolean);
const missingPrice=notice==='price-required' ? products.find(p=>p.id===priceId) : undefined;
const needsPrice=(p:(typeof products)[number])=>!p.published && !p.prices.some(price=>
  price.enabled && (price.amount>0 || (p.kind==='WORKSHEET' && price.amount===0))
);
const listedProducts=products.filter(p=>
  (!productKind || p.kind===productKind) &&
  (!publication || p.published===(publication==='PUBLISHED')) &&
  (!subject || p.subject.trim()===subject) &&
  (!terms.length || terms.every(term=>[p.name,p.slug,p.subject].join(' ').toLowerCase().includes(term)))
);
const productFilters=[
  {name:'kind',label:'Type',current:productKind,other:'status',keep:publication,options:[['EBOOK','E-Book'],['BUNDLE','Bundles Books']]},
  {name:'status',label:'Status',current:publication,other:'kind',keep:productKind,options:[['PUBLISHED','Published'],['UNPUBLISHED','Unpublished']]},
];
const types={EBOOK:'E-book',WORKBOOK:'Workbook',WORKSHEET:'Worksheet',BUNDLE:'Bundled Books'};
const fmt=await access(tab==='orders'?orders.flatMap(o=>o.items):[]);
const history=[
  ...orders.map(o=>({id:o.id,time:o.createdAt.getTime(),email:o.email,country:o.countryCode,
    products:o.items.map(i=>i.name),types:o.items.map(i=>types[i.product.kind]+' · '+labels[fmt(i.id)]),
    total:money(o.total,o.currency,o.countryCode),status:String(o.status)})),
  ...(downloads||[]).map(d=>({id:d.id,time:d.time,email:d.email,country:d.countryCode,
    products:[d.name+' ('+d.format+')'],types:['Free Worksheet'],total:'Free',status:'Download issued'}))
].sort((a,b)=>b.time-a.time);
const paid=orders.filter(o=>o.status==='PAID');const editing=products.find(p=>p.id===edit);return <div className="min-h-screen bg-slate-50"><header className="bg-navy text-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 p-6"><div><Link className="text-2xl font-black" href="/admin">⚙️ Axarmala Admin</Link><p className="text-sm text-blue-200">Manage your learning store</p></div><div className="flex items-center gap-3"><Link href="/" className="text-sm font-bold">View store →</Link><Logout/></div></div></header><div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 lg:grid-cols-[220px_1fr]"><nav className="card flex flex-wrap gap-2 p-4 lg:block lg:space-y-2 lg:self-start">{[['overview','📊 Overview'],['upload','📤 Upload Product'],['products','📚 Product List'],['bundles','📦 Bundled Books'],['pricing','💰 Country pricing'],['digital','📖 Digital Book pricing'],['countries','🌏 Countries'],['orders','🛒 Orders']].map(([t,label])=><Link key={t} href={'/admin?tab='+t} className={'block rounded-xl px-4 py-3 text-sm font-bold '+(tab===t?'bg-orange text-white':'hover:bg-slate-100')}>{label}</Link>)}</nav><main className="min-w-0"><div className="mb-6 flex items-start justify-between gap-3 sm:items-center">
  <h1 className="text-3xl font-black text-navy">{tab==='overview'?'Dashboard':tab==='upload'?(editing?'Edit Product':'Upload Product'):bundles?'Bundled Books':tab==='products'?'Product List':tab==='pricing'?'Local pricing':tab==='digital'?'Digital Book pricing':tab==='countries'?'Allowed countries':'Orders'}</h1>
  {tab==='upload' && <Link href="/admin?tab=products" className="shrink-0 rounded-xl bg-sky-100 px-3 py-3 text-sm font-bold text-navy hover:bg-sky-200 focus-visible:outline-offset-2">Product List <span aria-hidden="true">→</span></Link>}
</div>{tab==='digital'&&<DigitalPrices notice={notice}/>}{tab==='overview'&&<div className="grid gap-4 md:grid-cols-3"><div className="card p-7"><p>Products</p><p className="mt-2 text-4xl font-black text-navy">{products.length}</p></div><div className="card p-7"><p>Paid orders</p><p className="mt-2 text-4xl font-black text-navy">{paid.length}</p></div><div className="card p-7"><p>Enabled countries</p><p className="mt-2 text-4xl font-black text-navy">{countries.filter(c=>c.enabled).length}</p></div><p className="col-span-full text-sm text-slate-500">For revenue totals, see Orders, grouped by local currency; amounts in different currencies must not be added together.</p></div>}{tab==='upload'&&<AdminProductForm key={editing?.id||'new'} product={editing}/>}{(tab==='products'||bundles)&&<div className="space-y-4">
  {tab==='products' && <div className="flex flex-wrap items-end gap-4">
    {productFilters.map(({name,label,current,other,keep,options})=>(
      <form key={name} action="/admin" method="get" aria-label={'Filter products by '+label}>
        <input type="hidden" name="tab" value="products"/>
        <input type="hidden" name="subject" value={subject}/>
        <input type="hidden" name="q" value={query}/>
        <input type="hidden" name={other} value={keep || 'ALL'}/>
        <p className="mb-1 text-sm font-bold text-slate-600">{label}</p>
        <div className="flex flex-wrap gap-2">
          {options.map(([value,title])=>{
            const selected=current===value;
            return <button key={value} type="submit" name={name} value={selected?'ALL':value}
              aria-pressed={selected}
              className={'rounded-xl border px-3 py-3 text-sm font-extrabold transition-colors focus-visible:outline-offset-4 '+(selected?'border-navy bg-navy text-white':'border-slate-200 bg-white text-navy hover:bg-sky-50')}>
              {title}
            </button>;
          })}
        </div>
      </form>
    ))}
    {(productKind || publication || query || subject) && <Link href="/admin?tab=products&kind=ALL&status=ALL" className="py-3 text-sm font-bold text-teal-800 underline underline-offset-4">Clear filters</Link>}
    <form role="search" aria-label="Search products" action="/admin" method="get" key={JSON.stringify([subject,query])}
      className="grid w-full min-w-0 items-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
      <input type="hidden" name="tab" value="products"/>
      <input type="hidden" name="kind" value={productKind || 'ALL'}/>
      <input type="hidden" name="status" value={publication || 'ALL'}/>
      <label className="min-w-0 text-sm font-bold text-navy">Subject
        <select name="subject" defaultValue={subject} className="admin-input mt-1 min-h-12 w-full">
          <option value="">All Subjects</option>
          {subjects.map(value=><option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <label className="min-w-0 text-sm font-bold text-navy">Search products
        <input type="search" name="q" defaultValue={query} maxLength={150} placeholder="Title, URL slug or subject" className="admin-input mt-1 min-h-12 w-full"/>
      </label>
      <button type="submit" className="min-h-12 rounded-xl bg-navy px-6 font-bold text-white hover:bg-teal-800">Search</button>
    </form>
  </div>}
  {bundles && <BundleBuilder books={products.filter(p=>p.published && p.pdfPath?.startsWith('blob:pdf/') && (p.kind==='EBOOK'||p.kind==='WORKBOOK')).map(({id,name,subject,ageMin,ageMax,pages})=>({id,name,subject,ageMin,ageMax,pages}))}/>}
  {bundles && <h2 className="text-xl font-black">Your bundles</h2>}
  {missingPrice ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-900">
    Cannot publish <strong>{missingPrice.name}</strong> without an enabled price.{' '}
    <Link className="font-bold underline underline-offset-2" href={'/admin?tab=pricing&edit='+encodeURIComponent(missingPrice.id)}>Set Pricing</Link>
  </p> : notice && <p role="status" className="card p-4 font-semibold">{notice==='prices-saved'?'Prices saved.':notice==='unchanged'?'No price changes to save.':notice==='pdf-cleanup'?'New PDF saved. The previous file could not be deleted. Check storage logs.':notice==='published'?'Product published.':notice==='unpublished'?'Product moved to drafts.':notice==='changed'?'Check the current status and PDF before trying again.':'Could not update publication. Please try again.'}</p>}
  <div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-4">Product</th><th scope="col" className="px-3">Subject</th><th className="pr-3">Type</th><th>Status</th><th>Actions</th></tr></thead><tbody>{listedProducts.length===0 && <tr><td colSpan={5} className="p-6 text-center text-slate-600">{query || subject?'No products match these filters.':productKind==='BUNDLE'?'No bundles found.':productKind==='EBOOK'?'No e-books found.':'No products found.'}</td></tr>}{listedProducts.map(p=><tr className="border-t" key={p.id}><td className="p-4 font-bold">{p.name}{bundles&&<small className="block font-normal">{p.pages} pages · {p.prices.length} country prices</small>}</td>
    <td className="min-w-[9rem] px-3 py-4 text-slate-700">{p.subject.trim() || 'Not set'}</td>
    <td className="pr-3">{p.kind}</td><td>{p.published?'Published':'Unpublished'}</td><td className="p-3">
    <div className="flex min-w-[12rem] flex-wrap items-center gap-2 font-bold">
      <Link className="rounded-lg bg-slate-100 px-3 py-2" href={'/admin?tab=upload&edit='+p.id}>Edit</Link>
      <Link className="rounded-lg bg-sky-100 px-3 py-2 text-sky-900" prefetch={false}
        href={productPath(country,p)+'?preview=1'} target="_blank" rel="noopener noreferrer">Preview</Link>
      {p.kind==='EBOOK' && (p.pdfPath
        ? <a href={'/admin/document/'+p.id} target="_blank" rel="noopener noreferrer"
            className="rounded-lg bg-indigo-100 px-3 py-2 text-indigo-900 hover:bg-indigo-200">View Document<span className="sr-only"> (opens in a new tab)</span></a>
        : <button type="button" disabled title="Upload a PDF first" className="rounded-lg bg-slate-100 px-3 py-2 text-slate-500">View Document</button>)}
      <Link className="rounded-lg bg-amber-100 px-3 py-2 text-amber-900" href={'/admin?tab=pricing&edit='+p.id}>Pricing</Link>
      <form action={setPublication}>
        <input type="hidden" name="kind" value={productKind || 'ALL'}/>
        <input type="hidden" name="status" value={publication || 'ALL'}/>
        <input type="hidden" name="subject" value={subject}/>
        <input type="hidden" name="q" value={query}/>
        <input type="hidden" name="id" value={p.id}/>
        <input type="hidden" name="publication" value={p.published?'unpublish':'publish'}/>
        <button disabled={(!p.published&&!p.pdfPath)||needsPrice(p)} className={'rounded-lg px-3 py-2 disabled:opacity-50 '+(p.published?'bg-rose-100 text-rose-900':'bg-teal-700 text-white')}>
          {p.published?'Unpublish':'Publish'}
        </button>
      </form>
    </div>
    {needsPrice(p)&&<p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
      {p.kind==='WORKSHEET'?'Enable a price before publishing.':'Set and enable a price above zero before publishing.'}{' '}
      <Link className="font-bold underline underline-offset-2" href={'/admin?tab=pricing&edit='+encodeURIComponent(p.id)}>Set Pricing</Link>
    </p>}
    {!p.published&&!p.pdfPath&&<p className="mt-2 text-xs">Add a PDF in Edit to publish.</p>}
  </td></tr>)}</tbody></table></div></div>}{tab==='pricing'&&<div className="space-y-6">
  <p className="text-slate-600">Enter local prices, such as 4.99 AUD or 149 INR. Leave new prices blank to keep the existing fallback. Save each book separately.</p>
  {edit && <Link className="inline-block font-bold underline" href="/admin?tab=products">← Product List</Link>}
  {edit && !editing && <p>Product not found.</p>}
  {products.filter(p=>!edit||p.id===edit).map(p=><BookPrices key={p.id} productId={p.id} name={p.name} pages={p.pages} ageMin={p.ageMin} ageMax={p.ageMax} rows={countries.map(c=>{
    const price=p.prices.find(x=>x.countryCode===c.code);
    return {code:c.code,name:c.name,currency:c.currency,amount:price?.amount,compareAt:price?.compareAt,enabled:price?.enabled??true};
  })}/>)}
</div>}{tab==='countries'&&<div className="space-y-6"><p className="text-sm text-slate-500">Countries must have valid two-letter codes and Stripe-supported three-letter currency codes. Confirm Stripe support before enabling.</p><div className="grid gap-4 md:grid-cols-2">{countries.map(c=><form action={saveCountry} key={c.code} className="card space-y-3 p-5"><input type="hidden" name="code" value={c.code}/><label>Country<input className="admin-input" name="name" defaultValue={c.name}/></label><label>ISO currency<input className="admin-input" name="currency" maxLength={3} defaultValue={c.currency}/></label><label className="flex gap-2"><input type="checkbox" name="enabled" defaultChecked={c.enabled}/>Enabled storefront and checkout</label><button className="btn w-full">Save {c.code.toUpperCase()}</button></form>)}</div><form action={saveCountry} className="card grid gap-3 p-5 md:grid-cols-4"><input className="admin-input" name="code" maxLength={2} placeholder="Country code (fr)" required/><input className="admin-input" name="name" placeholder="Country name" required/><input className="admin-input" name="currency" maxLength={3} placeholder="Currency (eur)" required/><label className="flex items-center gap-2"><input name="enabled" type="checkbox" defaultChecked/>Enabled</label><button className="btn md:col-span-4">Add country</button></form></div>}{tab==='orders'&&<>
  <p className="mb-4 text-sm text-slate-600">Latest 100 orders and 100 free downloads. Free downloads are excluded from sales totals.</p>
  {!downloads&&<p role="alert">Free downloads could not be loaded. Refresh to retry.</p>}
  <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
    <thead className="bg-slate-100"><tr>{['Date (UTC)','Customer','Product','Product Type','Country','Total','Status'].map(label=><th key={label} className="p-3">{label}</th>)}</tr></thead>
    <tbody>{history.map(o=><tr key={o.id} className="border-t align-top">
      <td className="p-3">{new Date(o.time).toISOString().slice(0,16).replace('T',' ')}</td>
      <td className="p-3 break-all">{o.email}</td>
      <td className="min-w-44 p-3">{o.products.map((name,i)=><div key={i}>{name}</div>)}</td>
      <td className="p-3">{o.types.map((kind,i)=><div key={i}>{kind}</div>)}</td>
      <td className="p-3">{o.country.toUpperCase()}</td><td className="p-3">{o.total}</td>
      <td className="p-3">{o.status}</td>
    </tr>)}</tbody>
  </table></div>
</>}{tab==='overview'&&<PasswordReset mode="admin"/>}</main></div></div>}
