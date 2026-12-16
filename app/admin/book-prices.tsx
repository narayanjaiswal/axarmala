'use client';

import { useState } from 'react';
import { savePrices } from './actions';

type Row = {code:string;name:string;currency:string;amount?:number;compareAt?:number|null;enabled:boolean};

export function BookPrices({productId,name,rows}:{productId:string;name:string;rows:Row[]}) {
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const [saved,setSaved]=useState(rows);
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
    <h2 className="mb-4 text-xl font-black text-navy">{name}</h2>
    <input type="hidden" name="productId" value={productId}/>
    <fieldset disabled={busy} className="grid min-w-0 gap-3 md:grid-cols-2">
      {saved.map(row=><div key={row.code} className="rounded-xl border p-4">
        <p className="font-bold">{row.name} ({row.currency.toUpperCase()})</p>
        <label className="mt-2 block text-sm">Price
          <input className="admin-input" type="number" name={'amount-'+row.code}
            required={row.amount!==undefined} min={row.amount===0?0:0.5} max="10000" step="0.01"
            defaultValue={row.amount===undefined?'':(row.amount/100).toFixed(2)}/>
        </label>
        <label className="mt-2 block text-sm">Compare at (optional)
          <input className="admin-input" type="number" name={'compareAt-'+row.code} min="0" max="10000" step="0.01"
            defaultValue={row.compareAt?(row.compareAt/100).toFixed(2):''}/>
        </label>
        <label className="mt-3 flex gap-2 text-sm"><input type="checkbox" name={'enabled-'+row.code}
          defaultChecked={row.enabled}/>Available in {row.code.toUpperCase()}</label>
      </div>)}
    </fieldset>
    <div className="mt-5 border-t pt-4">
      {error && <p role="alert" className="mb-3 text-red-800">{error}</p>}
      {message && <p role="status" className="mb-3 text-teal-800">{message}</p>}
      <button type="submit" disabled={busy || !rows.length} className="btn w-full">{busy?'Saving…':'Save Price'}</button>
    </div>
  </form>;
}
