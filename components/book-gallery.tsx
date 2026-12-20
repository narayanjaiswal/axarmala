'use client';

import { createPortal } from 'react-dom';
import { useEffect, useRef, useState, type PointerEvent } from 'react';

const middle = {x:50,y:50};
const clamp = (n:number) => Math.max(0,Math.min(100,n));

export function BookGallery({name,cover,images,worksheet=false,discount=0}:{discount?:number;worksheet?:boolean;name:string;cover:string|null;images:string[]}) {
  const pages = [
    ...(cover ? [{src:cover,label:worksheet?'Worksheet preview':'Cover'}] : []),
    ...images.map((src,i)=>({src,label:'Page preview '+(i+1)}))
  ];
  const viewer=useRef<HTMLDialogElement>(null);
  const frame=useRef<HTMLDivElement>(null);
  const [index,setIndex]=useState(0);
  const [point,setPoint]=useState(middle);
  const [hover,setHover]=useState(false);
  const [panel,setPanel]=useState<{left:number;top:number;width:number;height:number;imageWidth:number;imageHeight:number}|null>(null);
  useEffect(()=>{
    if(!hover) return;
    const hide=()=>setHover(false);
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape') hide();};
    window.addEventListener('scroll',hide,true);
    window.addEventListener('resize',hide);
    window.addEventListener('blur',hide);
    window.addEventListener('keydown',escape);
    return ()=>{
      window.removeEventListener('scroll',hide,true);
      window.removeEventListener('resize',hide);
      window.removeEventListener('blur',hide);
      window.removeEventListener('keydown',escape);
    };
  },[hover]);
  const [zoom,setZoom]=useState(false);
  const [preview,setPreview]=useState<number|null>(null);
  const enlarged=preview===null ? undefined : pages[preview];
  useEffect(()=>{
    if(preview===null) return;
    const close=()=>setPreview(null);
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape') close();};
    window.addEventListener('keydown',escape);
    window.addEventListener('blur',close);
    window.addEventListener('scroll',close,true);
    return ()=>{
      window.removeEventListener('keydown',escape);
      window.removeEventListener('blur',close);
      window.removeEventListener('scroll',close,true);
    };
  },[preview]);
  const current=pages[index] || pages[0];
  if(!current) return <div className="py-16 text-7xl" aria-label="Book">📚</div>;

  function move(e:PointerEvent<HTMLDivElement>){
    if(e.pointerType==='mouse') setHover(true);
    else if(!zoom) return;
    const box=e.currentTarget.getBoundingClientRect();
    const left=box.right+16;
    const width=Math.min(box.width,document.documentElement.clientWidth-left-16);
    const height=Math.min(box.height,window.innerHeight-32,width*1.15);
    setPanel(e.pointerType==='mouse' && window.innerWidth>=1024 && width>=260 && height>=180
      ? {left,top:Math.max(16,Math.min(box.top,window.innerHeight-height-16)),width,height,imageWidth:box.width,imageHeight:box.height}
      : null);
    setPoint({x:clamp((e.clientX-box.left)*100/box.width),y:clamp((e.clientY-box.top)*100/box.height)});
  }
  const side=hover ? panel : null;
  const scale=2.5;
  // Clamp the sampled rectangle so the zoom view never shows blank edges.
  const area=side && (() => {
    const width=side.width/scale, height=side.height/scale;
    const x=Math.max(0,Math.min(side.imageWidth-width,point.x*side.imageWidth/100-width/2));
    const y=Math.max(0,Math.min(side.imageHeight-height,point.y*side.imageHeight/100-height/2));
    return {width,height,x,y};
  })();
  const origin=point.x+'% '+point.y+'%';
  return <>
    <div ref={frame} className="relative w-full select-none overflow-hidden rounded-xl bg-white shadow-xl"
      style={{containerType:'inline-size',touchAction:zoom?'none':'auto',cursor:zoom?'crosshair':'zoom-in'}}
      onPointerMove={move} onPointerLeave={()=>setHover(false)}
      onPointerDown={e=>{if(zoom)e.currentTarget.setPointerCapture(e.pointerId);move(e);}}
      onPointerCancel={()=>setHover(false)}>
      <img src={current.src} alt={name+' — '+current.label} draggable={false} fetchPriority="high"
        onLoad={()=>{if(index>0) frame.current?.scrollIntoView({block:"nearest",inline:"nearest"});}}
        width={worksheet?962:undefined} height={worksheet?1300:undefined} className="block h-auto w-full"/>
      {discount > 0 && (
        <span className="pointer-events-none absolute right-2 top-2 grid aspect-square w-[clamp(3.75rem,18cqw,5rem)] rotate-6 place-items-center text-[#19346b] drop-shadow-[0_3px_4px_rgba(25,52,107,0.28)] sm:right-3 sm:top-3"
          style={{fontFamily:'var(--font-heading), system-ui, sans-serif'}}>
          <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
            <path d="M50 6 Q63 -2 72 12 Q88 12 88 28 Q102 37 94 50 Q102 63 88 72 Q88 88 72 88 Q63 102 50 94 Q37 102 28 88 Q12 88 12 72 Q-2 63 6 50 Q-2 37 12 28 Q12 12 28 12 Q37 -2 50 6Z"
              fill="#ffda57" stroke="white" strokeWidth="4" />
            <circle cx="50" cy="50" r="37" fill="none" stroke="#c35b16" strokeWidth="1.7" strokeDasharray="3 4" strokeLinecap="round"/>
            <path fill="#a63426" d="M50 16l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
          </svg>
          <span className="relative flex flex-col items-center pt-1 font-black leading-none">
            <span className="text-[clamp(1rem,4.8cqw,1.375rem)] tracking-tight">{discount}%</span>
            <span className="mt-0.5 text-[clamp(0.625rem,2.6cqw,0.75rem)] tracking-widest text-[#982e24]">OFF</span>
          </span>
        </span>
      )}
      {side && area && <>
        <div aria-hidden className="pointer-events-none absolute rounded-md border-2 border-teal-700 bg-teal-300/20 ring-1 ring-white"
          style={{width:area.width,height:area.height,left:area.x,top:area.y}}/>
        {createPortal(
          <div aria-hidden className="pointer-events-none fixed z-50 overflow-hidden rounded-xl bg-white shadow-2xl ring-2 ring-teal-600"
            style={{left:side.left,top:side.top,width:side.width,height:side.height}}>
            <img src={current.src} alt="" className="block max-w-none"
              style={{width:side.imageWidth*scale,height:side.imageHeight*scale,
                transform:'translate3d('+(-area.x*scale)+'px,'+(-area.y*scale)+'px,0)'}}/>
          </div>, document.body)}
      </>}
      {!side && (hover || zoom) && <div aria-hidden className="pointer-events-none absolute inset-0"
        style={{clipPath:'circle(min(22cqw, 94px) at '+origin+')'}}>
        <img src={current.src} alt="" className="h-full w-full bg-white object-contain"
          style={{transform:'scale(2.5)',transformOrigin:origin}}/>
        <div className="absolute aspect-square w-[44%] max-w-[188px] -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white ring-2 ring-navy"
          style={{left:point.x+'%',top:point.y+'%'}}/>
      </div>}
    </div>
    {worksheet && <>
      <button type="button" className="mx-1 mt-4 rounded-full bg-white px-4 py-2 font-bold text-navy shadow-sm ring-1 ring-sky-200"
        onClick={()=>{setZoom(false);setHover(false);viewer.current?.showModal();}}>Full screen</button>
      <dialog ref={viewer} aria-label={name} className="fixed inset-0 m-auto h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-slate-950/90"
        onClick={e=>{if(e.target===e.currentTarget)viewer.current?.close();}}>
        <button type="button" className="mx-auto my-2 block rounded-full bg-white px-5 py-2 font-bold text-navy" onClick={()=>viewer.current?.close()}>Close preview</button>
        <img src={current.src} alt={name} className="mx-auto h-[calc(100dvh-4rem)] w-auto max-w-full object-contain"/>
      </dialog>
    </>}
    <button type="button" className="mt-4 rounded-full bg-navy px-5 py-2 font-bold text-white"
      aria-pressed={zoom}
      onClick={()=>{setPoint(middle);setHover(false);setZoom(!zoom);}}
      onKeyDown={e=>{
        if(e.key==='Escape'){setZoom(false);setHover(false);return;}
        if(!zoom || !['ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key)) return;
        e.preventDefault();
        setPoint(p=>({x:clamp(p.x+(e.key==='ArrowRight'?5:e.key==='ArrowLeft'?-5:0)),
          y:clamp(p.y+(e.key==='ArrowDown'?5:e.key==='ArrowUp'?-5:0))}));
      }}>{zoom?'Turn off magnifier':'Magnify 2.5×'}</button>
    <p className="mt-2 px-4 text-sm text-slate-700">{zoom?'Drag on the image or use the arrow keys.':'Hover over the image or tap Magnify.'}</p>
    {images.length>0 && <section className="mt-6 px-4 text-left md:px-6">
      <h2 className="mb-1 text-xl font-bold">Inside the book</h2>
      <p className="mb-3 text-sm text-slate-700">Hover for a full-screen preview. Click or tap to show the image above.</p>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {pages.map((page,i)=><button type="button" key={page.src+i}
          aria-label={'Show '+page.label} aria-pressed={current===page}
          onPointerEnter={e=>{if(e.pointerType==='mouse') setPreview(i);}}
          onPointerLeave={()=>setPreview(null)}
          onPointerCancel={()=>setPreview(null)}
          onClick={()=>{setPreview(null);setIndex(i);setHover(false);setZoom(false);setPoint(middle);
            frame.current?.scrollIntoView({block:'nearest',inline:'nearest'});}}
          className={'rounded-xl bg-white p-1 shadow-sm focus-visible:outline-offset-4 '+(current===page?'ring-2 ring-orange':'hover:ring-2 hover:ring-navy')}>
          <img src={page.src} loading="lazy" alt="" className="aspect-[4/5] w-full rounded-lg object-contain"/>
        </button>)}
      </div>
    </section>}
    {enlarged && createPortal(
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] bg-black/90 p-2 sm:p-4">
        <img key={enlarged.src} src={enlarged.src} alt="" className="h-full w-full object-contain"/>
      </div>,document.body)}
  </>;
}
