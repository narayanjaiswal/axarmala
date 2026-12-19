'use client';
import { ShoppingCart, ShoppingBag } from 'lucide-react';
import {useState} from 'react';
import {labels,Format,quote} from '@/lib/formats';
import {money} from '@/lib/countries';
import { Checkout } from './cart';

export function ProductActions({ id, country, returnPath, ready, priced, add, options }: {
  add:(key:string)=>Promise<void>; options?:{base?:{amount:number;country:{currency:string}};rate?:{amount:number;country:{currency:string}}}; id:string; country:string; returnPath:string; ready:boolean; priced:boolean;
}) {
  const [choice,setChoice]=useState<Format>(options?.base?'E':options?.rate?'D':'E');
  const key=id+(options&&choice!=='E'?'~'+choice:'');
  return <>
    {options&&<fieldset className="mb-4 grid gap-2"><legend className="mb-2 text-xl font-extrabold text-navy">Choose a format</legend>
      {(['E','D','B'] as const).map(k=>{
        const q=quote(options.base,options.rate,k);
        const enabled=!!q&&q.amount>0;
        return <label key={k} className={'flex flex-wrap items-center gap-2 rounded-2xl border-2 p-3 '+(!enabled?'border-slate-100 text-slate-500':choice===k?'cursor-pointer border-teal-600 bg-teal-50':'cursor-pointer border-slate-200')}>
          <input type="radio" name="format" checked={choice===k} disabled={!enabled} onChange={()=>setChoice(k)} className="accent-teal-700"/>
          <span className="flex-1 font-bold">{labels[k]}<small className="block font-normal">{k==='E'?'Download and print the PDF':k==='D'?'Read online in your library':'Printable PDF and online reader'}</small></span>
          <strong>{enabled&&q?money(q.amount,q.country.currency,country)+' '+q.country.currency.toUpperCase():'Unavailable'}</strong>
        </label>
      })}
    </fieldset>}
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2">
      <form action={add.bind(null,key)}>
        <button className="btn-secondary w-full gap-1 !px-2">
          <ShoppingCart size={17} aria-hidden/>Add to Cart
        </button>
      </form>
      {ready ? <Checkout country={country} ids={[key]} label="Buy Now" returnPath={returnPath}/>
        : <button disabled className="btn w-full gap-2 !bg-slate-500 !px-2 disabled:cursor-not-allowed">
          <ShoppingBag size={17} aria-hidden/>Buy Now
        </button>}
    </div>
    {!ready && <p className="mt-2 text-sm text-slate-600">
      {priced ? 'Checkout opens when the PDF is ready.' : 'Save to cart while pricing is pending.'}
    </p>}
  </>;
}
