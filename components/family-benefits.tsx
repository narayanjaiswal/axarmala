import { BookOpen, Download, Printer, ShieldCheck } from 'lucide-react';

const benefits = [
  {icon: ShieldCheck, title: 'Secure payment', text: 'Pay through Stripe’s secure checkout.', colour: 'bg-teal-100 text-teal-800'},
  {icon: Download, title: 'Instant PDF download', text: 'Download your E-Book from My Library as soon as payment is confirmed.', colour: 'bg-sky-100 text-sky-800'},
  {icon: Printer, title: 'Kid-friendly print size', text: 'Select “Actual Size” (100%) to print at 18.5 cm × 25 cm.', colour: 'bg-amber-100 text-amber-800'},
  {icon: BookOpen, title: 'Read online anytime', text: 'Open your Digital Book in My Library whenever your child wants to read.', colour: 'bg-violet-100 text-violet-800'},
];

export function FamilyBenefits() {
  return (
    <section aria-label="Shopping and reading with Axarmala" className="border-y border-amber-200/70 bg-white">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-6 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-slate-200 lg:py-8">
        {benefits.map(({icon: Icon, title, text, colour}) => (
          <li key={title} className="flex flex-col items-center text-center lg:px-4">
            <span className={`mb-3 grid h-12 w-12 -rotate-6 place-items-center rounded-2xl ${colour}`}>
              <Icon aria-hidden="true" size={27} strokeWidth={2.2} className="rotate-6" />
            </span>
            <h2 className="text-base font-extrabold leading-tight text-navy sm:text-lg">{title}</h2>
            <p className="mt-1.5 max-w-[16rem] text-sm leading-5 text-slate-600">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
