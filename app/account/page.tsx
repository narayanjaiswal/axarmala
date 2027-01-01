import { PasswordReset } from '@/components/password-reset';
import {access} from '@/lib/digital';
import {labels} from '@/lib/formats';
import {redirect} from 'next/navigation';
import Link from 'next/link';
import {getUser} from '@/lib/auth';
import {db} from '@/lib/db';
import {Logout} from '@/components/logout';
import {Logo} from '@/components/logo';
import {money} from '@/lib/countries';
import {resolveStoreCountry} from '@/lib/store-country';
import {BookOpen, Download, Library, Pencil, ReceiptText, ChevronDown, Sparkles} from 'lucide-react';

const colours=['bg-sky-100','bg-amber-100','bg-teal-100','bg-rose-100','bg-violet-100'];
export default async function Account(){
  const user=await getUser();
  if(!user)redirect('/login');
  const country=await resolveStoreCountry();
  const orders=await db.order.findMany({
    where:{userId:user.id},
    include:{items:{include:{product:{select:{coverUrl:true}}}}},
    orderBy:{createdAt:'desc'}
  });
  const format=await access(orders.flatMap(o=>o.items));
  const books=orders.filter(o=>o.status==='PAID').flatMap(o=>o.items);
  const pending=orders.filter(o=>o.status==='PENDING').length;
  const shop='/'+country+'/shop?kind=';
  return <div className="min-h-screen bg-[#fffbf3] text-navy">
    <header className="border-b border-amber-100 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <div className="[&_a]:!w-40 sm:[&_a]:!w-52"><Logo priority href={'/'+country}/></div>
        <div className="flex flex-wrap items-center gap-3 text-sm font-bold [&_button]:rounded-full [&_button]:px-4">
          {user.isAdmin&&<Link href="/admin" className="underline underline-offset-4">Admin dashboard</Link>}
          <Logout/>
        </div>
      </div>
    </header>
    <main className="mx-auto max-w-6xl px-4 pb-14 pt-5 sm:px-8 sm:pt-8">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-sky-100 shadow-sm">
        <img src="/storytime-adventures-banner.png" alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-[80%_center] sm:object-right"/>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-cream via-cream/95 to-transparent sm:bg-gradient-to-r sm:from-cream sm:via-cream/90"/>
        <div className="px-5 pb-6 pt-36 sm:max-w-[65%] sm:p-9 lg:p-12">
          <p className="flex items-center gap-2 font-extrabold text-teal-800"><Sparkles size={19} aria-hidden/> Little minds, big discoveries</p>
          <h1 className="my-3 text-4xl font-black leading-tight sm:text-5xl">My learning library</h1>
          <p className="mb-5 text-lg">{books.length?'Pick a book to read or an activity to print.':'Find a story or activity to share today.'}</p>
          <div className="flex flex-wrap gap-2 text-sm font-extrabold">
            <Link className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-3 text-white" href={shop+'BOOKS'}><BookOpen size={18} aria-hidden/>Activity Books</Link>
            <Link className="inline-flex items-center gap-2 rounded-full bg-lemon px-4 py-3" href={shop+'FREE'}><Pencil size={18} aria-hidden/>Free Worksheets</Link>
          </div>
        </div>
      </section>
      <div className="mb-4 mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-2xl font-black"><Library aria-hidden className="text-teal-700"/>My books <span className="rounded-full bg-teal-100 px-3 py-1 text-base text-teal-900">{books.length}</span></h2>
        <a href="#orders" className="inline-flex items-center gap-2 py-2 text-sm font-bold underline underline-offset-4"><ReceiptText size={17} aria-hidden/>Order history</a>
      </div>
      {pending>0&&<p className="mb-4 rounded-xl bg-amber-100 p-4">Waiting for payment confirmation on {pending} {pending===1?'order':'orders'}. Your books will appear here after payment.</p>}
      {books.length?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {books.map((item,i)=>{
          const kind=format(item.id);
          return <article key={item.id} className="card flex min-w-0 flex-col overflow-hidden">
            <div className={'grid h-64 place-items-center '+colours[i%colours.length]}>
              {item.product.coverUrl?<img src={item.product.coverUrl} alt="" loading="lazy" className="h-56 w-auto max-w-[90%] rounded-lg object-contain drop-shadow-lg"/>:<BookOpen size={80} aria-hidden/>}
            </div>
            <div className="flex flex-1 flex-col p-5">
              <span className="text-sm font-bold text-teal-800">{labels[kind]}</span>
              <h3 className="mb-5 mt-1 break-words text-xl font-extrabold">{item.name}</h3>
              <div className="mt-auto grid gap-2">
                {kind!=='E'&&<Link prefetch={false} href={'/account/read/'+item.id} className="inline-flex items-center justify-center gap-2 rounded-full bg-navy py-3 font-bold text-white"><BookOpen size={19} aria-hidden/>Read Digital Book</Link>}
                {kind!=='D'&&<a href={'/downloads/'+item.id} className="inline-flex items-center justify-center gap-2 rounded-full bg-lemon py-3 font-bold"><Download size={19} aria-hidden/>Download PDF</a>}
              </div>
            </div>
          </article>
        })}
      </div>:<div className="card p-8 text-center">
        <BookOpen aria-hidden size={48} className="mx-auto mb-3 text-teal-700"/>
        <h3 className="text-xl font-bold">Your bookshelf is ready!</h3>
        <p className="mt-2 text-slate-600">Books you buy with this account will appear here.</p>
      </div>}
      <section id="orders" className="card mt-8 scroll-m-4 p-5 sm:p-7">
        <h2 className="text-2xl font-black">Order history</h2>
        <p className="mb-4 break-all text-sm text-slate-600">Signed in as {user.email}</p>
        {orders.length?orders.map(o=><details key={o.id} className="group border-t">
          <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 py-4 text-sm">
            <span className="mr-auto"><b>Order {o.id.slice(0,8).toUpperCase()}</b><span className="block text-slate-600">{o.createdAt.toLocaleDateString('en-AU',{dateStyle:'medium'})}</span></span>
            <span className={'rounded-full px-3 py-1 font-bold '+(o.status==='PAID'?'bg-teal-100 text-teal-900':'bg-slate-100')}>{o.status}</span>
            <b>{money(o.total,o.currency,o.countryCode)} {o.currency.toUpperCase()}</b><ChevronDown size={18} className="group-open:rotate-180" aria-hidden/>
          </summary>
          <ul className="space-y-2 pb-4">{o.items.map(item=><li key={item.id} className="break-words rounded-xl bg-slate-50 p-3">{item.name} · {labels[format(item.id)]}</li>)}</ul>
        </details>):<p>No orders yet.</p>}
      </section>
      {!user.isAdmin && <PasswordReset mode="self"/>}
    </main>
  </div>;
}
