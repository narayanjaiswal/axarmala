'use client';
import Link from 'next/link';
import {useEffect,useState,useRef} from 'react';
import styles from './reader.module.css';

const root='/pdf-preview-4.10.38/';
type Sheet={canvas:HTMLCanvasElement;total:number;page:number};
type Spread={left:Sheet;right?:Sheet};
async function renderPage(id:string,page:number,signal:AbortSignal):Promise<Sheet>{
  const response=await fetch('/api/read/'+encodeURIComponent(id)+'?page='+page,{signal,cache:'no-store'});
  if(!response.ok)throw Error();
  const total=Number(response.headers.get('X-Page-Count'));
  if(!Number.isInteger(total)||total<page)throw Error();
  const bytes=await response.arrayBuffer();
  const pdf=await import(/* webpackIgnore: true */ root+'pdf.min.mjs');
  signal.throwIfAborted();
  pdf.GlobalWorkerOptions.workerSrc=root+'pdf.worker.min.mjs';
  const task=pdf.getDocument({data:bytes,isEvalSupported:false,cMapUrl:root+'cmaps/',cMapPacked:true,standardFontDataUrl:root+'standard_fonts/'});
  const destroy=()=>{void task.destroy()};
  signal.addEventListener('abort',destroy,{once:true});
  try{
    const doc=await task.promise;
    const sheet=await doc.getPage(1);
    const view=sheet.getViewport({scale:1});
    const viewport=sheet.getViewport({scale:Math.min(1500/view.width,2050/view.height)});
    const canvas=document.createElement('canvas');
    canvas.width=viewport.width;canvas.height=viewport.height;
    canvas.setAttribute('aria-label','Page '+page);
    await sheet.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
    return {canvas,total,page};
  }finally{
    signal.removeEventListener('abort',destroy);
    if(!signal.aborted)destroy();
  }
}

function Paper({sheet,right=false}:{sheet?:Sheet;right?:boolean}){
  return <div className={styles.paper+' '+(right?styles.right:'')} ref={el=>{
    if(el)el.replaceChildren(...(sheet?[sheet.canvas]:[]));
  }}/>;
}

export default function Reader({id,title}:{id:string;title:string}){
  return <Book key={id} id={id} title={title}/>;
}

function Book({id,title}:{id:string;title:string}){
  const [current,setCurrent]=useState<Spread>();
  const [turn,setTurn]=useState<Spread>();
  const [target,go]=useState(1);
  const [zoom,setZoom]=useState(false);
  const [failed,setFailed]=useState(false);
  const [attempt,retry]=useState(0);
  const leaf=useRef<HTMLDivElement>(null);
  const area=useRef<HTMLDivElement>(null);
  const first=current?.left.page??1,total=current?.left.total??0;
  const busy=!failed&&(!current||target!==first||!!turn);
  const forward=target>first;
  const prev=busy||first===1,next=busy||first+1>=total;
  function jump(n:number){
    if(busy)return;
    setFailed(false);
    go(n-((n-1)%2));
    if(failed)retry(v=>v+1);
  }
  useEffect(()=>{
    if(current?.left.page===target)return;
    const controller=new AbortController();
    const read=(n:number)=>renderPage(id,n,controller.signal);
    async function open(){
      const left=await read(target);
      const right=target<left.total?await read(target+1):undefined;
      if(controller.signal.aborted)return;
      if(right&&left.total!==right.total)throw Error();
      const spread={left,right};
      area.current?.scrollTo(0,0);
      if(!current||window.matchMedia('(prefers-reduced-motion: reduce)').matches)setCurrent(spread);
      else setTurn(spread);
    }
    open().catch(()=>{if(!controller.signal.aborted)setFailed(true)});
    return ()=>controller.abort();
  },[id,target,current,attempt]);

  useEffect(()=>{
    if(!turn||!leaf.current)return;
    const animation=leaf.current.animate([
      {transform:'rotateY(0deg)'},
      {transform:'rotateY('+(forward?-180:180)+'deg)'}
    ],{duration:680,easing:'cubic-bezier(.35,.06,.18,1)',fill:'forwards'});
    animation.onfinish=()=>{setCurrent(turn);setTurn(undefined)};
    return ()=>animation.cancel();
  },[turn,forward]);

  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.target instanceof HTMLSelectElement||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='ArrowLeft'&&!prev)jump(first-2);
      if(e.key==='ArrowRight'&&!next)jump(first+2);
    }
    window.addEventListener('keydown',key);
    return ()=>window.removeEventListener('keydown',key);
  });
  const range=(n:number)=>n<total?n+'–'+(n+1):String(n);
  return <main className={styles.reader}>
    <header className={styles.bar}>
      <Link href="/account">← Library</Link>
      <h1 className="truncate font-bold">{title}</h1>
      <button disabled={busy} onClick={()=>setZoom(!zoom)}>{zoom?'Fit book':'Zoom in'}</button>
    </header>
    <div ref={area} className={styles.area}>
      {current&&<div className={styles.book+' '+(zoom?styles.zoom:'')}>
        <Paper sheet={turn&&!forward?turn.left:current.left}/>
        <Paper right sheet={turn&&forward?turn.right:current.right}/>
        {turn&&<div ref={leaf} aria-hidden="true" className={styles.leaf+' '+(forward?styles.forward:styles.backward)}>
          <div className={styles.face}><Paper right={forward} sheet={forward?current.right:current.left}/></div>
          <div className={styles.back}><Paper right={!forward} sheet={forward?turn.left:turn.right}/></div>
        </div>}
      </div>}
    </div>
    <div role="status" className="text-center text-sm font-bold">
      {failed?<p>Couldn’t open these pages. <button className="underline" onClick={()=>jump(target)}>Try again</button></p>:
        busy&&!turn?'Opening page '+target+'…':null}
    </div>
    <nav className={styles.controls} aria-label="Book pages">
      <button disabled={prev} onClick={()=>jump(first-2)}>← Prev</button>
      {total>0&&<label><select aria-label="Go to pages" disabled={busy} value={first} onChange={e=>jump(Number(e.target.value))}>
        {Array.from({length:Math.ceil(total/2)},(_,i)=><option key={i} value={2*i+1}>{range(2*i+1)}</option>)}
      </select> <span aria-live="polite">of {total}</span></label>}
      <button disabled={next} onClick={()=>jump(first+2)}>Next →</button>
    </nav>
  </main>;
}
