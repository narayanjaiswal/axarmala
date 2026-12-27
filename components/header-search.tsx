'use client';

import {useEffect,useRef,useState} from 'react';
import {BookOpen,Check,ChevronDown,Languages,Palette,Search,type LucideIcon} from 'lucide-react';

type FilterProps = {
  country:string;
  subjects:string[];
  languages:string[];
  query?:string;
  kind?:string;
  subject?:string;
  language?:string;
};

type Choice = [string,string];
const formats:Choice[]=[['','All Formats'],['BOOKS','Activity Books'],['BUNDLE','Bundled Books'],['FREE','Free Worksheets']];
const choices=(all:string,items:string[]):Choice[]=>[['',all],...items.map((item):Choice=>[item,item])];

function Filter({label,name,initial,options,icon:Icon,tint}:{
  label:string;name:string;initial:string;options:Choice[];icon:LucideIcon;tint:string;
}){
  const box=useRef<HTMLDetailsElement>(null);
  const current=useRef<HTMLElement>(null);
  const [value,setValue]=useState(options.find(([key])=>key.toLowerCase()===initial.toLowerCase())?.[0]??'');
  const selected=options.find(([key])=>key===value)??options[0];
  function close(){
    if(box.current) box.current.open=false;
    current.current?.focus({preventScroll:true});
  }
  useEffect(()=>{
    function outside(event:PointerEvent){
      const el=box.current;
      if(el?.open && !el.contains(event.target as Node)) el.open=false;
    }
    document.addEventListener('pointerdown',outside);
    return ()=>document.removeEventListener('pointerdown',outside);
  },[]);
  return <details ref={box} className="group relative min-w-0"
    onBlur={e=>{if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open=false}}
    onKeyDown={e=>{
      if(e.key==='Escape' && e.currentTarget.open){e.preventDefault();close()}
      if(e.target===current.current && (e.key==='ArrowDown'||e.key==='ArrowUp')){
        e.preventDefault();
        e.currentTarget.open=true;
        e.currentTarget.querySelector<HTMLInputElement>('input:checked')?.focus();
      }
    }}>
    <summary ref={current} className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-navy shadow-sm transition hover:border-teal-400 focus-visible:outline-teal-700 group-open:border-teal-500 group-open:ring-2 group-open:ring-teal-100 [&::-webkit-details-marker]:hidden">
      <span className={'shrink-0 rounded-xl p-2 '+tint}><Icon size={20} aria-hidden/></span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold text-slate-500">{label}</span>
        <span className="block truncate text-sm font-extrabold">{selected[1]}</span>
      </span>
      <ChevronDown size={18} className="shrink-0 text-teal-700 transition-transform group-open:rotate-180" aria-hidden/>
    </summary>
    <div role="radiogroup" aria-label={label} className="mt-2 max-h-[min(21rem,48vh)] w-full overflow-y-auto overscroll-contain rounded-2xl border border-teal-100 bg-white p-1.5 shadow-lg shadow-slate-900/10 md:absolute md:z-40">
      {options.map(([key,title])=><label key={key} className={'relative flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-bold focus-within:ring-2 focus-within:ring-inset focus-within:ring-teal-600 '+(key===value?'bg-teal-50 text-teal-800':'text-slate-700 hover:bg-amber-50')}>
        <input type="radio" className="absolute inset-0 h-full w-full cursor-pointer opacity-0" name={name} value={key}
          checked={key===value} onChange={()=>setValue(key)} onClick={e=>{if(e.detail>0) close()}}
          onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();close()}}}/>
        {title}{key===value && <Check size={18} aria-hidden className="shrink-0 text-teal-700"/>}
      </label>)}
    </div>
  </details>;
}

export function HeaderSearch({country,subjects,languages,query='',kind='',subject='',language=''}:FilterProps){
  return <form key={JSON.stringify([query,kind,subject,language,subjects,languages])} action={'/'+country+'/shop'} method="get"
    role="search" aria-label="Filter learning materials"
    className="mt-6 grid w-full min-w-0 grid-cols-1 items-start gap-3 rounded-3xl border border-teal-100 bg-gradient-to-r from-teal-50 via-sky-50 to-amber-50 p-3 shadow-sm md:grid-cols-3 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
    {query && <input type="hidden" name="q" value={query} />}
    <Filter label="Format" name="kind" initial={kind==='EBOOK'?'BOOKS':kind} options={formats} icon={BookOpen} tint="bg-teal-100 text-teal-800"/>
    <Filter label="Subject" name="subject" initial={subject} options={choices('All Subjects',subjects)} icon={Palette} tint="bg-amber-100 text-amber-800"/>
    <Filter label="Language" name="language" initial={language} options={choices('All Languages',languages)} icon={Languages} tint="bg-violet-100 text-violet-700"/>
    <button type="submit" className="btn min-h-12 gap-2 !rounded-2xl !px-6 shadow-sm focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2 md:col-span-3 lg:col-span-1 lg:min-h-16"><Search size={18} aria-hidden/>Search</button>
  </form>;
}
