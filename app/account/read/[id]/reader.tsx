'use client';
import Link from 'next/link';
import {useEffect,useState,useRef} from 'react';
const root='/pdf-preview-4.10.38/';
export default function Reader({id,title}:{id:string;title:string}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const [page,setPage]=useState(1),[count,setCount]=useState(0);
  const [zoom,setZoom]=useState(false),[attempt,retry]=useState(0);
  const [state,setState]=useState('loading');
  useEffect(()=>{
    const stop=new AbortController();
    let dispose=()=>{};
    setState('loading');
    async function paint(){
      const response=await fetch('/api/read/'+encodeURIComponent(id)+'?page='+page,{signal:stop.signal,cache:'no-store'});
      if(!response.ok)throw Error();
      const total=Number(response.headers.get('X-Page-Count'));
      const bytes=await response.arrayBuffer();
      const pdf=await import(/* webpackIgnore: true */ root+'pdf.min.mjs');
      if(stop.signal.aborted)return;
      pdf.GlobalWorkerOptions.workerSrc=root+'pdf.worker.min.mjs';
      const task=pdf.getDocument({data:bytes,isEvalSupported:false,cMapUrl:root+'cmaps/',cMapPacked:true,standardFontDataUrl:root+'standard_fonts/'});
      dispose=()=>{void task.destroy()};
      const doc=await task.promise;
      const sheet=await doc.getPage(1);
      const view=sheet.getViewport({scale:1});
      const viewport=sheet.getViewport({scale:Math.min(1800/view.width,2500/view.height)});
      const tmp=document.createElement('canvas');
      tmp.width=viewport.width;tmp.height=viewport.height;
      await sheet.render({canvasContext:tmp.getContext('2d'),viewport}).promise;
      if(stop.signal.aborted||!canvas.current)return;
      const c=canvas.current;c.width=tmp.width;c.height=tmp.height;
      c.getContext('2d')!.drawImage(tmp,0,0);
      c.parentElement?.scrollTo(0,0);
      setCount(total);setState('ready');
    }
    paint().catch(()=>{if(!stop.signal.aborted)setState('error')});
    return ()=>{stop.abort();dispose()};
  },[id,page,attempt]);
  useEffect(()=>{
    function turn(e:KeyboardEvent){
      if(e.target instanceof HTMLSelectElement || state!=='ready')return;
      if(e.key==='ArrowLeft')setPage(p=>Math.max(1,p-1));
      if(e.key==='ArrowRight')setPage(p=>Math.min(count,p+1));
    }
    window.addEventListener('keydown',turn);return ()=>window.removeEventListener('keydown',turn);
  },[count,state]);
  return <main className="flex h-dvh flex-col bg-sky-50 text-navy">
    <header className="flex items-center justify-between gap-3 bg-white px-4 py-3">
      <Link href="/account" className="shrink-0 font-bold">← Library</Link>
      <h1 className="truncate font-bold">{title}</h1>
      <button className="shrink-0 rounded-full bg-amber-100 px-3 py-2 font-bold" onClick={()=>setZoom(!zoom)}>{zoom?'Fit page':'Zoom in'}</button>
    </header>
    <div aria-live="polite" className="min-h-0 flex-1 overflow-auto p-3 text-center">
      {state==='loading'&&<p className="py-12">Opening page {page}…</p>}
      {state==='error'&&<p className="py-12">Could not open this page. <button className="underline" onClick={()=>retry(attempt+1)}>Try again</button></p>}
      <canvas aria-label={'Page '+page+' of '+title} ref={canvas} className={'mx-auto bg-white shadow-lg '+(state==='ready'?'block ':'hidden ')+(zoom?'w-[165%] max-w-none':'h-full w-full object-contain')}/>
    </div>
    <nav aria-label="Book pages" className="flex flex-wrap items-center justify-center gap-3 bg-white p-3 font-bold">
      <button className="btn-secondary disabled:opacity-40" disabled={page===1||state==='loading'} onClick={()=>setPage(page-1)}>← Prev</button>
      {count>0&&<label><select aria-label="Go to page" value={page} onChange={e=>setPage(Number(e.target.value))}>{Array.from({length:count},(_,i)=><option key={i}>{i+1}</option>)}</select> / {count}</label>}
      <button className="btn disabled:opacity-40" disabled={page>=count||state==='loading'} onClick={()=>setPage(page+1)}>Next →</button>
    </nav>
  </main>
}
