'use client';

import { useState } from 'react';
import { savePrices } from './actions';

type Row = {code:string;name:string;currency:string;amount?:number;compareAt?:number|null;enabled:boolean};

export function BookPrices({productId,name,pages,ageMin,ageMax,rows}:{productId:string;name:string;pages:number;ageMin:number;ageMax:number;rows:Row[]}) {
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const [saved,setSaved]=useState(() => {
    const priority: Record<string,number> = { in: 0, au: 1, sg: 2 };
    const rank = (row:Row) => priority[row.code.toLowerCase()] ?? 3;
    return [...rows].sort((a,b) => rank(a)-rank(b));
  });
  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data=new FormData(event.currentTarget);
    const next=saved.map(row=>{
      const code=row.code;
      const raw=String(data.get('amount-'+code) || '');
      const compare=String(data.get('compareAt-'+code) || '');
      if (!raw && !compare && row.amount===undefined) return row;
      const amount=raw ? Math.round(Number(raw)*100) : undefined;
      const compareAt=Math.round(Number(compare)*100)||null;
      const enabled=data.has('enabled-'+code);
      if (amount!==row.amount || compareAt!==(row.compareAt??null) || enabled!==row.enabled || !raw)
        data.append('countryCode',code);
      return {...row,amount,compareAt,enabled};
    });
    setError('');
    if (!data.has('countryCode')) {setMessage('No price changes to save.');return;}
    setBusy(true);
    setMessage('');
    try {
      const result=await savePrices(data);
      if(result.error) setError(result.error);
      else {setSaved(next);setMessage('Prices saved for '+name+'.');}
    } catch {
      setError('Could not confirm the save. Check your connection and try again.');
    } finally {setBusy(false);}
  }
  return <form className="card p-6" onSubmit={submit} onChange={()=>{setMessage('');setError('');}}>
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <h2 className="min-w-0 break-words text-xl font-black text-navy">{name}</h2>
      <span className="whitespace-nowrap rounded-full bg-teal-100 px-3 py-1 text-sm font-bold text-teal-900">{pages} {pages===1?'page':'pages'}</span>
      <span className="whitespace-nowrap rounded-full bg-sky-100 px-3 py-1 text-sm font-bold text-sky-900">
        {ageMin===ageMax ? 'Age '+ageMin : 'Ages '+ageMin+'–'+ageMax}
      </span>
    </div>
    <p className="mb-4 text-sm text-slate-600">Use Compare at for the original price. Leave it blank to show only the selling price.</p>
    <input type="hidden" name="productId" value={productId}/>
    <fieldset disabled={busy} className="grid min-w-0 gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      {saved.map(row=><CountryPrice key={row.code} row={row}/>)}
    </fieldset>
    <div className="mt-5 border-t pt-4">
      {error && <p role="alert" className="mb-3 text-red-800">{error}</p>}
      {message && <p role="status" className="mb-3 text-teal-800">{message}</p>}
      <button type="submit" disabled={busy || !rows.length} className="btn w-full">{busy?'Saving…':'Save Price'}</button>
    </div>
  </form>;
}

function CountryPrice({row}:{row:Row}) {
  const currency=row.currency.toUpperCase();
  const [price,setPrice]=useState(row.amount===undefined?'':(row.amount/100).toFixed(2));
  const [original,setOriginal]=useState(row.compareAt?(row.compareAt/100).toFixed(2):'');
  const before=Math.round(Number(original)*100);
  const saving=before-Math.round(Number(price)*100);
  return <fieldset className="min-w-0 rounded-xl border p-4">
        <legend className="px-1 font-bold">{row.name} ({currency})</legend>
        <div className="grid grid-cols-1 gap-3">
        <label className="mt-2 block min-w-0 text-sm font-semibold">Price ({currency})
          <input className="admin-input" type="number" name={'amount-'+row.code}
            required={row.amount!==undefined || original!==''} min={row.amount===0?0:0.5} max="10000" step="0.01"
            value={price} onChange={e=>setPrice(e.target.value)} placeholder="Selling price" inputMode="decimal"/>
        </label>
        <label className="mt-2 block min-w-0 text-sm font-semibold">Compare at (optional) · {currency}
          <input className="admin-input" type="number" name={'compareAt-'+row.code} min="0" max="10000" step="0.01"
            value={original} onChange={e=>setOriginal(e.target.value)} placeholder="Original price" inputMode="decimal"/>
        </label>
        </div>
        <div aria-live="polite" className="mt-2 text-sm">
          {original!=='' && (price==='' ? <span>Enter a selling price for {row.name}.</span> :
            saving>0 && before>0 ?
            <span className="font-bold text-teal-800">Save {currency} {(saving/100).toFixed(2)} ({Number((100*saving/before).toFixed(1))}% off)</span> :
            <span className="text-amber-900">Use a higher original price to display a discount.</span>)}
        </div>
        <label className="mt-3 flex gap-2 text-sm"><input type="checkbox" name={'enabled-'+row.code}
          defaultChecked={row.enabled}/>Available in {row.code.toUpperCase()}</label>
      </fieldset>;
}
