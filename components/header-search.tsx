import {Search} from 'lucide-react';

type FilterProps = {
  country:string;
  subjects:string[];
  languages:string[];
  query?:string;
  kind?:string;
  subject?:string;
  language?:string;
};

export function HeaderSearch({country,subjects,languages,query='',kind='',subject='',language=''}:FilterProps){
  const shop='/'+country+'/shop';
  const input='min-h-12 min-w-0 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-navy shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100';
  return <form key={JSON.stringify([query,kind,subject,language])} action={shop} method="get"
    role="search" aria-label="Filter learning materials"
    className="mt-6 grid w-full min-w-0 grid-cols-1 gap-3 rounded-3xl border-2 border-amber-200 bg-amber-50 p-3 shadow-sm min-[420px]:grid-cols-2 md:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
    {query && <input type="hidden" name="q" value={query} />}
    <select aria-label="Format" name="kind" className={input} defaultValue={kind==='EBOOK'?'BOOKS':kind}>
      <option value="">All Format</option>
      <option value="BOOKS">Activity Books</option>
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
    <button type="submit" className="btn min-h-12 gap-2 !px-4 shadow-sm focus-visible:ring-2 focus-visible:ring-orange focus-visible:ring-offset-2"><Search size={18} aria-hidden/>Search</button>
  </form>;
}
