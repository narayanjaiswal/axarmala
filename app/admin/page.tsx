import {ensureLanguages} from '@/lib/product-language';
import {recentDownloads} from '@/lib/worksheet-access';
import {BundleBuilder} from './bundle-builder';
import { productPath } from '@/lib/product-path';
import {resolveStoreCountry} from '@/lib/store-country';
import Link from 'next/link';import {redirect} from 'next/navigation';import {getUser} from '@/lib/auth';import {db} from '@/lib/db';import {money} from '@/lib/countries';import {BookPrices} from './book-prices';import {saveCountry,setPublication} from './actions';import {AdminProductForm} from '@/components/admin-product-form';import {Logout} from '@/components/logout';
export default async function Admin({searchParams}:{searchParams:Promise<{tab?:string;edit?:string;notice?:string}>}){const user=await getUser();if(!user?.isAdmin)redirect('/login');const {tab:section='overview',edit,notice}=await searchParams;const tab=section==='products'&&edit?'upload':section;const bundles=tab==='bundles';const country=bundles||tab==='products'?await resolveStoreCountry():'';
await ensureLanguages();
const [countries,products,orders]=await Promise.all([db.country.findMany({orderBy:{name:'asc'}}),db.product.findMany({include:{prices:true,languageInfo:true},orderBy:{createdAt:'desc'}}),db.order.findMany({include:{items:{include:{product:{select:{kind:true}}}}},orderBy:{createdAt:'desc'},take:100})]);const downloads=tab==='orders'?await recentDownloads().catch(()=>null):[];
const types={EBOOK:'E-book',WORKBOOK:'Workbook',WORKSHEET:'Worksheet',BUNDLE:'Bundled Books'};
const history=[
  ...orders.map(o=>({id:o.id,time:o.createdAt.getTime(),email:o.email,country:o.countryCode,
    products:o.items.map(i=>i.name),types:o.items.map(i=>types[i.product.kind]),
    total:money(o.total,o.currency,o.countryCode),status:String(o.status)})),
  ...(downloads||[]).map(d=>({id:d.id,time:d.time,email:d.email,country:d.countryCode,
    products:[d.name+' ('+d.format+')'],types:['Free Worksheet'],total:'Free',status:'Download issued'}))
].sort((a,b)=>b.time-a.time);
const paid=orders.filter(o=>o.status==='PAID');const editing=products.find(p=>p.id===edit);return <div className="min-h-screen bg-slate-50"><header className="bg-navy text-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 p-6"><div><Link className="text-2xl font-black" href="/admin">⚙️ Axarmala Admin</Link><p className="text-sm text-blue-200">Manage your learning store</p></div><div className="flex items-center gap-3"><Link href="/" className="text-sm font-bold">View store →</Link><Logout/></div></div></header><div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 lg:grid-cols-[220px_1fr]"><nav className="card flex flex-wrap gap-2 p-4 lg:block lg:space-y-2 lg:self-start">{[['overview','📊 Overview'],['upload','📤 Upload Product'],['products','📚 Product List'],['bundles','📦 Bundled Books'],['pricing','💰 Country pricing'],['countries','🌏 Countries'],['orders','🛒 Orders']].map(([t,label])=><Link key={t} href={'/admin?tab='+t} className={'block rounded-xl px-4 py-3 text-sm font-bold '+(tab===t?'bg-orange text-white':'hover:bg-slate-100')}>{label}</Link>)}</nav><main className="min-w-0"><h1 className="mb-6 text-3xl font-black text-navy">{tab==='overview'?'Dashboard':tab==='upload'?(editing?'Edit Product':'Upload Product'):bundles?'Bundled Books':tab==='products'?'Product List':tab==='pricing'?'Local pricing':tab==='countries'?'Allowed countries':'Orders'}</h1>{tab==='products'&&<form action={transfer} className="card p-4"><p>{notice}</p><button className="btn" name="step" value="Check catalogue">Check catalogue</button> <button className="btn" name="step" value="Copy files">Copy files</button> <button className="btn" name="step" value="Import catalogue">Import catalogue</button></form>}{tab==='overview'&&<div className="grid gap-4 md:grid-cols-3"><div className="card p-7"><p>Products</p><p className="mt-2 text-4xl font-black text-navy">{products.length}</p></div><div className="card p-7"><p>Paid orders</p><p className="mt-2 text-4xl font-black text-navy">{paid.length}</p></div><div className="card p-7"><p>Enabled countries</p><p className="mt-2 text-4xl font-black text-navy">{countries.filter(c=>c.enabled).length}</p></div><p className="col-span-full text-sm text-slate-500">For revenue totals, see Orders, grouped by local currency; amounts in different currencies must not be added together.</p></div>}{tab==='upload'&&<AdminProductForm key={editing?.id||'new'} product={editing}/>}{(tab==='products'||bundles)&&<div className="space-y-4">
  {bundles && <BundleBuilder books={products.filter(p=>p.published && p.pdfPath?.startsWith('blob:pdf/') && (p.kind==='EBOOK'||p.kind==='WORKBOOK')).map(({id,name,subject,ageMin,ageMax,pages})=>({id,name,subject,ageMin,ageMax,pages}))}/>}
  {bundles && <h2 className="text-xl font-black">Your bundles</h2>}
  {notice && !notice.includes("existing,") && !notice.startsWith("Copied through") && <p role="status" className="card p-4 font-semibold">{notice==='prices-saved'?'Prices saved.':notice==='unchanged'?'No price changes to save.':notice==='pdf-cleanup'?'New PDF saved. The previous file could not be deleted. Check storage logs.':notice==='published'?'Product published.':notice==='unpublished'?'Product moved to drafts.':notice==='changed'?'Check the current status and PDF before trying again.':'Could not update publication. Please try again.'}</p>}
  <div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-100"><tr><th className="p-4">Product</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead><tbody>{products.filter(p=>!bundles||p.kind==='BUNDLE').map(p=><tr className="border-t" key={p.id}><td className="p-4 font-bold">{p.name}{bundles&&<small className="block font-normal">{p.pages} pages · {p.prices.length} country prices</small>}</td><td>{p.kind}</td><td>{p.published?'Published':'Draft'}</td><td className="p-3">
    <div className="flex min-w-[12rem] flex-wrap items-center gap-2 font-bold">
      <Link className="rounded-lg bg-slate-100 px-3 py-2" href={'/admin?tab=upload&edit='+p.id}>Edit</Link>
      <Link className="rounded-lg bg-sky-100 px-3 py-2 text-sky-900" prefetch={false}
        href={productPath(country,p)+'?preview=1'} target="_blank" rel="noopener noreferrer">Preview</Link>
      <Link className="rounded-lg bg-amber-100 px-3 py-2 text-amber-900" href={'/admin?tab=pricing&edit='+p.id}>Pricing</Link>
      <form action={setPublication}>
        <input type="hidden" name="id" value={p.id}/>
        <input type="hidden" name="publication" value={p.published?'unpublish':'publish'}/>
        <button disabled={!p.published&&!p.pdfPath} className={'rounded-lg px-3 py-2 disabled:opacity-50 '+(p.published?'bg-rose-100 text-rose-900':'bg-teal-700 text-white')}>
          {p.published?'Unpublish':'Publish'}
        </button>
      </form>
    </div>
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
</>}</main></div></div>}

import {requireAdmin} from '@/lib/auth';
import {uploadStore} from '@/lib/uploads';
import {createHash,randomUUID} from 'node:crypto';
import {headers} from 'next/headers';
const manifest='migration/catalogue-9ce349b7';
const digest=(v:string|Buffer)=>createHash('sha256').update(v).digest('hex');
function report(msg:string):never {redirect('/admin?tab=products&notice='+encodeURIComponent(msg))}
async function inventory(){
 return db.product.findMany({include:{prices:true,languageInfo:true},orderBy:{id:'asc'}})
}
async function transfer(form:FormData){
 'use server';
 await requireAdmin();
 if(!['axarmala.netlify.app','axarmala.com','www.axarmala.com'].includes((await headers()).get('host')||''))throw Error('Production only');
 const store=uploadStore(),step=String(form.get('step'));
 const raw=await store.get(manifest,{type:'text'});
 if(!raw||digest(raw)!=='9f9737cf5e7b48670e5493a367c952f39414dd054ef31a4c1ad1f9b1f405f3e5')report('No matching snapshot');
 const {products,countries}=JSON.parse(raw) as {products:Awaited<ReturnType<typeof inventory>>,countries:{currency:string;code:string}[]};
 const local=await inventory(), markets=await db.country.findMany();
 const rows=products.flatMap(p=>p.prices);
 const bad=rows.filter(r=>!markets.some(m=>m.code===r.countryCode&&m.currency===countries.find(c=>c.code===m.code)?.currency));
 if(bad.length)report('Check currencies for '+Array.from(new Set(bad.map(r=>r.countryCode))).join(','));
 const collisions=products.filter(p=>local.some(l=>l.id===p.id||l.slug===p.slug));
 if(collisions.length)report('Production contains '+local.length+' products, '+collisions.length+' matching IDs or slugs. No changes.');
 const paths=new Map<string,string>();
 function asset(url:string){
 if(paths.has(url))return paths.get(url)!;
 if(!/^(blob:pdf\/|\/api\/media\/)[0-9a-f-]{36}\.(pdf|png|webp|jpg)$/i.test(url))throw Error('Unexpected asset');
 const h=digest('9f9737cf5e7b48670e5493a367c952f39414dd054ef31a4c1ad1f9b1f405f3e5'+url);
 const dest=url.replace(/[0-9a-f-]{36}\./i,[h.slice(0,8),h.slice(8,12),'4'+h.slice(13,16),'a'+h.slice(17,20),h.slice(20,32)].join('-')+'.');
 paths.set(url,dest);return dest
 }
 for(const p of products){
 if(p.pdfPath)p.pdfPath=asset(p.pdfPath);
 if(p.coverUrl)p.coverUrl=asset(p.coverUrl);
 if(p.previewUrl)p.previewUrl=p.previewUrl.replace(/\/api\/media\/[a-f0-9-]+\.(?:png|jpg|webp)/gi,asset)
 }
 const files=Array.from(paths,([a,b])=>[a,b].map(x=>x.replace('blob:','').replace('/api/media/','covers/')));
 let missing=0;
 if(step==='Check catalogue'||step==='Import catalogue')for(let i=0;i<files.length;i+=10)await Promise.all(files.slice(i,i+10).map(async ([a])=>{if(!await store.getMetadata(a))missing++}));
 if(missing) report(missing+' source files missing');
 const summary=local.length+' existing, '+products.length+' incoming, '+rows.length+' prices, '+files.length+' files';
 if(step==='Check catalogue')report('Ready: '+summary);
 let copied=0;const start=Date.now();for(let i=0;i<files.length;i+=5){
 const group=files.slice(i,i+5);
 const pending=(await Promise.all(group.map(async ([a,b])=>await store.getMetadata(b)?null:[a,b]))).filter((x):x is string[]=>!!x);
 if(!pending.length)continue;
 if(step!=='Copy files')report('Copy files first');
 await Promise.all(pending.map(async ([a,b])=>{
 const data=await store.get(a,{type:'arrayBuffer'});if(!data?.byteLength)throw Error('Empty asset');
 const hash=digest(Buffer.from(data));
 await store.set(b,data,{onlyIfNew:true,metadata:{hash}});
 const copy=await store.get(b,{type:'arrayBuffer'});
 if(!copy||hash!==digest(Buffer.from(copy)))throw Error('Copy mismatch')
 }));
 copied+=pending.length;if(copied>=15||Date.now()-start>7000)report('Copied through '+(i+group.length)+' of '+files.length)
 }
 if(step!=='Import catalogue')report('All files staged. '+summary);
 await db.$transaction(async tx=>{
 await tx.product.createMany({data:products.map(({prices,languageInfo,...p})=>p)});
 await tx.productPrice.createMany({data:rows});
 if(products.some(p=>p.languageInfo))await tx.productLanguage.createMany({data:products.flatMap(p=>p.languageInfo?[p.languageInfo]:[])});
 const check=await tx.product.findMany({where:{id:{in:products.map(p=>p.id)}},include:{prices:true,languageInfo:true},orderBy:{id:'asc'}});
 const norm=(ps:typeof products)=>JSON.stringify(ps.map(p=>({...p,prices:p.prices.sort((a,b)=>a.id.localeCompare(b.id))})));
 if(norm(products)!==norm(check))throw Error('Verification failed')
 },{timeout:20000});
 report('Verified import: '+summary)
}
