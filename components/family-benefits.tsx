import { BookOpen, Download, Printer, ShieldCheck } from 'lucide-react';
import { benefits } from '@/lib/family-benefits';

const badges = {
  payment: [ShieldCheck, 'bg-teal-100 text-teal-800'],
  download: [Download, 'bg-sky-100 text-sky-800'],
  print: [Printer, 'bg-amber-100 text-amber-800'],
  read: [BookOpen, 'bg-violet-100 text-violet-800'],
} as const;

export function FamilyBenefits({footer=false}:{footer?:boolean}) {
  return (
    <section aria-label="Shopping and reading with Axarmala" className={footer
      ? 'mb-10 pt-2 lg:pt-6'
      : 'border-y border-amber-200/70 bg-white px-4 py-7 text-navy'}>
      <ul className={footer
        ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4'
        : 'mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-slate-200'}>
        {benefits.map(({icon, title, text}) => {
          const [Icon, colour] = badges[icon];
          return (
            <li key={icon} className={footer
              ? 'flex items-start gap-4 rounded-3xl border border-white/20 bg-gradient-to-br from-[#244887] to-[#163571] p-5 text-white shadow-md lg:flex-col lg:items-center lg:gap-3 lg:pt-0 lg:text-center'
              : 'flex flex-col items-center gap-3 text-center lg:px-5'}>
              <span className={`grid h-12 w-12 shrink-0 -rotate-6 place-items-center rounded-2xl ${colour} ${footer ? 'shadow-md ring-4 ring-navy lg:-mt-6' : ''}`}>
                <Icon aria-hidden="true" size={26} strokeWidth={2.2} className="rotate-6" />
              </span>
              <div>
                <h2 className="text-base font-extrabold leading-tight xl:text-lg">{title}</h2>
                <p className={`mt-1.5 text-sm leading-5 ${footer ? 'text-blue-100' : 'max-w-[16rem] text-slate-600'}`}>{text}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
