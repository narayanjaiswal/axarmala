import Link from 'next/link';
import { guides } from '@/lib/worksheet-guides';

const groups = [
  ['subject','Browse by subject','bg-teal-50 border-teal-100'],
  ['age','Browse by age','bg-amber-50 border-amber-100'],
  ['india','Year-wise/Class-wise worksheets','bg-indigo-50 border-indigo-100'],
];

export function WorksheetDirectory({country}:{country:string}) {
  return <div className="mt-8 space-y-5">
    {groups.map(([group,heading,colour]) => (
      <section key={group} className={'rounded-3xl border p-5 sm:p-7 '+colour}>
        <h2 className="text-2xl font-black text-navy">{heading}</h2>
        <div className={'mt-4 grid gap-3 sm:grid-cols-2 '+(group==='age'?'lg:grid-cols-3':'lg:grid-cols-4')}>
          {guides.filter(g=>g.group===group).map(g=>
            <Link key={g.path} href={'/'+(group==='india'?'in':country)+'/'+g.path}
              className="flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 font-bold text-navy shadow-sm hover:text-teal-800 hover:shadow-md focus-visible:ring-2">
              <span>{g.label}{group==='age' && <small className="block font-normal text-slate-600">{g.title}</small>}</span>
              <span aria-hidden="true">→</span>
            </Link>)}
        </div>
      </section>
    ))}
    <h2 className="pt-5 text-3xl font-black text-navy">All free worksheets</h2>
  </div>;
}
