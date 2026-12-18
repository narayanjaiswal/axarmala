'use client';
import {useState} from 'react';
import {generateBundle} from './generate-bundle';

type Book={id:string;name:string;ageMin:number;ageMax:number;subject:string;pages:number};

export function BundleBuilder({books}:{books:Book[]}) {
  const [selected,setSelected]=useState<string[]>([]);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const chosen=books.filter(b=>selected.includes(b.id));
  const pairs:Book[][]=[];
  const pool=[...books];
  while(pool.length>1){
    const first=pool.shift()!;
    const fits=(b:Book)=>b.ageMin<=first.ageMax && b.ageMax>=first.ageMin;
    let index=pool.findIndex(b=>fits(b)&&b.subject===first.subject);
    if(index<0) index=pool.findIndex(fits);
    if(index>=0) pairs.push([first,...pool.splice(index,1)]);
  }
  return <form className="card space-y-4 p-5" onSubmit={async e=>{
    e.preventDefault();
    if(busy) return;
    const form=new FormData(e.currentTarget);
    setBusy(true);
    setMessage('');
    try {
      const result=await generateBundle(form);
      setMessage(result.error||result.message||'');
      if(!result.error) setSelected([]);
    } catch {setMessage('Check the bundle list before retrying.');}
    finally {setBusy(false);}
  }}>
    <h2 className="text-xl font-black text-navy">Generate bundled books</h2>
    <p>Select 2–6 published books with overlapping ages. Each draft includes one merged PDF.</p>
    <fieldset disabled={busy} className="space-y-4">
      {pairs.length>0 && <details><summary className="cursor-pointer font-bold text-teal-800">Suggested pairs</summary>
        {pairs.map(pair=><button key={pair[0].id} type="button" className="mt-2 block rounded-xl bg-sky-50 p-3 text-left text-sm font-bold" onClick={()=>setSelected(pair.map(b=>b.id))}>{pair.map(b=>b.name).join(' + ')}</button>)}
      </details>}
      {books.length<2 && <p>At least two published e-books or workbooks with PDFs are needed.</p>}
      <div className="grid max-h-80 gap-2 overflow-y-auto sm:grid-cols-2">
        {books.map(b=><label key={b.id} className="flex items-start gap-3 rounded-xl border p-3 has-[:checked]:bg-teal-50">
          <input type="checkbox" name="book" value={b.id} checked={selected.includes(b.id)}
            disabled={selected.length>=6&&!selected.includes(b.id)}
            onChange={e=>setSelected(e.target.checked?[...selected,b.id]:selected.filter(id=>id!==b.id))}/>
          <span className="font-bold">{b.name}<small className="block font-normal">Ages {b.ageMin}–{b.ageMax} · {b.pages} pages</small></span>
        </label>)}
      </div>
      <label className="block font-bold">Bundle discount (%) <input className="input w-24" type="number" min="0" max="90" required defaultValue={20} name="discount"/></label>
      <p className="text-sm text-slate-600">Prices use the combined selling price in each country where every book has an active paid price. The original total becomes the comparison price when discounted.</p>
      <button className="btn disabled:opacity-50" disabled={chosen.length<2}>{busy?'Creating PDF…':'Generate draft bundle ('+chosen.length+' books)'}</button>
    </fieldset>
    <p role="status" className="font-bold">{message}</p>
  </form>;
}
