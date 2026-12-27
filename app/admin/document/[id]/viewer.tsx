'use client';
import {useEffect,useRef,useState} from 'react';

export default function Viewer({id,title,ageMin,ageMax}:{id:string;title:string;ageMin:number;ageMax:number}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const [number,setNumber]=useState(1);
  const [count,setCount]=useState(0);
  const [status,setStatus]=useState('Loading page…');
  const [retry,setRetry]=useState(0);
  const [large,setLarge]=useState(false);
  useEffect(()=>{
    const controller=new AbortController();
    const {signal}=controller;
    setStatus('Loading page…');
    async function load(){
      const response=await fetch('/api/admin/document/'+encodeURIComponent(id)+'?page='+number,{signal,cache:'no-store'});
      if(!response.ok) throw new Error();
      const bitmap=await createImageBitmap(await response.blob());
      try {
        if(signal.aborted||!canvas.current) return;
        const surface=canvas.current;
        surface.width=bitmap.width;
        surface.height=bitmap.height;
        const context=surface.getContext('2d');
        if(!context) throw new Error();
        context.drawImage(bitmap,0,0);
        setCount(Number(response.headers.get('X-Page-Count')));
        setStatus('');
      } finally {bitmap.close();}
    }
    load().catch(()=>{if(!signal.aborted)setStatus('Unable to display this page. Check your admin session and try again.');});
    return ()=>controller.abort();
  },[id,number,retry]);
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if((e.ctrlKey||e.metaKey)&&['s','p'].includes(e.key.toLowerCase())) e.preventDefault();
      if(status||e.target instanceof HTMLInputElement) return;
      if(e.key==='ArrowRight') setNumber(n=>Math.min(count,n+1));
      if(e.key==='ArrowLeft') setNumber(n=>Math.max(1,n-1));
    }
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  },[count,status]);
  return <main className="flex h-dvh flex-col bg-slate-100 text-navy print:hidden" onContextMenu={e=>e.preventDefault()}>
    <header className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 shadow-sm">
      <div className="min-w-0 flex-1 basis-52">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Axarmala · Admin preview</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="min-w-0 font-bold [overflow-wrap:anywhere]">{title}</h1>
          <span className="whitespace-nowrap rounded-full bg-sky-100 px-3 py-1 text-sm font-bold text-sky-900">
            {ageMin===ageMax ? `Age ${ageMin}` : `Ages ${ageMin}–${ageMax}`}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm font-bold">
        <button className="rounded-lg bg-navy p-2 text-white disabled:opacity-40" disabled={!!status||number<=1} onClick={()=>setNumber(number-1)}>Previous</button>
        <form key={number} onSubmit={e=>{
          e.preventDefault();
          const n=Number(new FormData(e.currentTarget).get('page'));
          if(Number.isInteger(n)&&n>=1&&n<=count) setNumber(n);
        }}>
          <input className="w-16 rounded-lg border p-2" aria-label="Page number" type="number" name="page" min={1} max={count||1} defaultValue={number} disabled={!!status}/> / {count||'…'}
        </form>
        <button className="rounded-lg bg-navy p-2 text-white disabled:opacity-40" disabled={!!status||number>=count} onClick={()=>setNumber(number+1)}>Next</button>
        <button className="rounded-lg bg-teal-100 p-2" onClick={()=>setLarge(!large)}>{large?'Fit page':'Fit width'}</button>
      </div>
    </header>
    <div key={number} className="min-h-0 flex-1 overflow-auto p-3">
      {status&&<div className="p-8 text-center" role="status">{status}
        {status!=='Loading page…'&&<button className="ml-3 underline" onClick={()=>setRetry(n=>n+1)}>Retry</button>}
      </div>}
      <canvas ref={canvas} role="img" aria-label={title+' page '+number} className={status?'hidden':'mx-auto block select-none bg-white shadow-lg '+(large?'h-auto w-full':'h-full w-auto max-w-full object-contain')}/>
    </div>
  </main>;
}
