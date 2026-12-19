import {baseId,formatOf,labels,quote,validKey} from '@/lib/formats';
import {digitalRate,ensureDigital} from '@/lib/digital';
import { productPath } from '@/lib/product-path';
import Link from 'next/link';
import { cartIds, updateCart } from '@/lib/cart';
import { Checkout } from '@/components/cart';
import { db } from '@/lib/db';
import { pricesFor, pickPrice } from '@/lib/pricing';
import { money } from '@/lib/countries';

export const metadata = { title:'Your cart', robots:{ index:false } };

export default async function Cart({params, searchParams}:{
  params:Promise<{country:string}>; searchParams:Promise<{full?:string}>
}) {
  const {country} = await params;
  const ids = await cartIds(country);
  const books = await db.product.findMany({
    where:{ id:{in:ids.map(baseId)}, published:true }, include:pricesFor(country)
  });
  const rate=await digitalRate(country);
  const groups = new Map<string,{id:string;amount:number}[]>();
  const rows = ids.map(id => {
    const book = books.find(b => b.id === baseId(id));
    const price = book?.pdfPath ? quote(pickPrice(book.prices,country),book.kind==="WORKSHEET"?undefined:rate,formatOf(id)) : undefined;
    const currency = price?.country.currency.toUpperCase();
    if (price && currency && price.amount > 0) {
      const group = groups.get(currency) || [];
      group.push({id,amount:price.amount});
      groups.set(currency,group);
    }
    return <li key={id} className="flex flex-wrap items-center gap-4 border-b py-5">
      {book?.coverUrl && <img alt="" src={book.coverUrl} className="w-16 rounded-lg"/>}
      <div className="min-w-0 flex-1 break-words font-bold">
        {book ? <Link href={productPath(country,book)}>{book.name}</Link> : 'Removed title'}
        <p className="text-sm text-teal-700">{labels[formatOf(id)]}</p><p>{price && currency && price.amount > 0 ? money(price.amount,currency,country)+' '+currency : 'Unavailable for checkout'}</p>
      </div>
      <form action={updateCart.bind(null,id,false)}><button className="underline">Remove</button></form>
    </li>;
  });
  return <main className="section min-h-[65vh]">
    <div className="card mx-auto max-w-3xl p-6">
      <h1 className="text-4xl font-bold">Your cart</h1>
      {(await searchParams).full && <p>Cart full. Remove a title before adding another.</p>}
      {ids.length ? <ul>{rows}</ul> : <p className="my-6">Your cart is empty.</p>}
      {groups.size > 1 && <p className="mt-5">Check out separately for each currency.</p>}
      {Array.from(groups, ([currency,items]) => <div key={currency} className="my-6 grid w-full grid-cols-1 gap-3">
        <strong className="flex flex-wrap items-baseline justify-between gap-2 text-lg text-navy">
          <span>Total to pay</span>
          <span className="text-xl tabular-nums">{money(items.reduce((sum,i)=>sum+i.amount,0),currency,country)} {currency}</span>
        </strong>
        <Checkout country={country} ids={items.map(i=>i.id)} label={'Checkout · '+currency}/>
      </div>)}
      <Link href={'/'+country+'/shop?kind=BOOKS'} className="mx-auto block w-fit max-w-full pt-4 text-center font-bold underline">Continue browsing books</Link>
    </div>
  </main>;
}
