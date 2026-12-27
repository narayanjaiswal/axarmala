import { BookOpen, Download, Printer, ShieldCheck } from 'lucide-react';
import { benefits } from '@/lib/family-benefits';

const badges = {
  payment: [ShieldCheck, 'bg-teal-100 text-teal-800'],
  download: [Download, 'bg-sky-100 text-sky-800'],
  print: [Printer, 'bg-amber-100 text-amber-800'],
  read: [BookOpen, 'bg-violet-100 text-violet-800'],
} as const;

export function FamilyBenefits() {
  return (
    <section aria-label="Shopping and reading with Axarmala" className="mb-10 rounded-3xl border border-white/20 bg-gradient-to-br from-white/10 to-white/5 p-5 text-white sm:p-7 lg:px-2">
      <ul className="grid gap-5 sm:grid-cols-2 sm:gap-7 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/20">
        {benefits.map(({icon, title, text}) => {
          const [Icon, colour] = badges[icon];
          return (
            <li key={icon} className="flex items-start gap-3 lg:flex-col lg:items-center lg:px-4 lg:text-center">
              <span className={`grid h-11 w-11 shrink-0 -rotate-6 place-items-center rounded-2xl ${colour}`}>
                <Icon aria-hidden="true" size={24} strokeWidth={2.2} className="rotate-6" />
              </span>
              <div>
                <h2 className="text-base font-extrabold leading-tight xl:text-lg">{title}</h2>
                <p className="mt-1.5 text-sm leading-5 text-blue-100 lg:mx-auto lg:max-w-[15rem]">{text}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
