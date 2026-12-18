'use client';

import {useSearchParams,usePathname} from 'next/navigation';
import {Search} from 'lucide-react';

export function HeaderSearch({country,subjects,languages}:{country:string;subjects:string[];languages:string[]}){
  const path=usePathname();
  const params=useSearchParams();
  const shop='/'+country+'/shop';
  const kind=path===shop?params.get('kind')||'':'';
  const subject=path===shop?params.get('subject')||'':'';
  const language=path===shop?params.get('language')||'':'';
  const input='input min-w-0 w-full bg-white text-sm font-semibold text-navy';
  return <form key={JSON.stringify([path,kind,subject,language])} action={shop} method="get"
    role="search" aria-label="Filter learning materials"
    className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-5 py-4 md:grid-cols-[1fr_1fr_1fr_auto] lg:px-10">
    <select aria-label="Format" name="kind" className={input} defaultValue={kind==='EBOOK'?'BOOKS':kind}>
      <option value="">All Format</option>
      <option value="BOOKS">All Books</option>
      <option value="BUNDLE">Bundled Books</option>
      <option value="FREE">Free Worksheets</option>
    </select>
    <select aria-label="Subject" name="subject" className={input} defaultValue={subject}>
      <option value="">All Subjects</option>
      {subjects.map(s=><option key={s} value={s}>{s}</option>)}
    </select>
    <select aria-label="Language" name="language" className={input} defaultValue={language}>
      <option value="">All Language</option>
      {languages.map(l=><option key={l} value={l}>{l}</option>)}
    </select>
    <button type="submit" className="btn gap-2"><Search size={18} aria-hidden/>Search</button>
  </form>;
}
