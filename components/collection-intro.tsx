import Link from 'next/link';
import {icons} from './menu-icons';

const sections = {
  BOOKS: {
    title: 'Activity Books',
    copy: 'Trace letters, solve number puzzles or explore space together.',
    benefits: [
      'Preview the pages to see if the activities suit your child.',
      'Choose a printable E-Book, a Digital Book to read together, or both.',
      'Reprint a favourite page and see what your child can do on their own.',
    ],
    theme: 'from-sky-100 to-teal-50 border-sky-200',
    accent: '#89dcf2',
  },
  BUNDLE: {
    title: 'Bundled Books',
    copy: 'Choose a set by age and subject, then print a few pages at a time for short practice sessions at home.',
    benefits: [
      'Save planning time with several related books in one set.',
      'Let your child pick the next book to keep practice interesting.',
      'Keep a fresh activity ready for busy afternoons and rainy weekends.',
    ],
    theme: 'from-violet-100 to-pink-50 border-violet-200',
    accent: '#d3baff',
  },
  FREE: {
    title: 'Free Worksheets',
    copy: 'Sign in with your email to get started.',
    benefits: [
      'Try an activity with your child for free before choosing a book.',
      'Print just one page for a quick, screen-free activity.',
      'See what your child enjoys, then explore books on that topic.',
    ],
    theme: 'from-amber-100 to-orange-50 border-amber-200',
    accent: '#ffdb83',
  },
} as const;

export function CollectionIntro({kind,country}:{kind:keyof typeof sections;country:string}) {
  const {title,copy,benefits,theme,accent}=sections[kind];
  return <>
    <nav aria-label="Breadcrumb" className="mb-4 text-sm font-bold">
      <ol className="flex flex-wrap items-center gap-2">
        <li><Link className="text-teal-800 underline-offset-4 hover:underline" href={'/'+country}>Home</Link></li>
        <li aria-current="page" className="text-navy"><span aria-hidden="true" className="mr-2 text-slate-500">›</span>{title}</li>
      </ol>
    </nav>
    <header className={'flex flex-col-reverse items-center gap-3 overflow-hidden rounded-3xl border bg-gradient-to-r px-5 py-5 text-center sm:flex-row sm:justify-between sm:gap-6 sm:px-8 sm:text-left lg:px-12 '+theme}>
      <div className="max-w-2xl">
        <h1 className="text-3xl font-black text-navy md:text-4xl lg:text-5xl">{kind==='BUNDLE'?'Printable Workbook Bundles for Kids':title}</h1>
        <p className="mt-3 text-base font-medium leading-relaxed text-slate-700 lg:text-lg">{copy}</p>
        <ul className="mx-auto mt-3 w-fit space-y-1.5 text-left text-sm font-semibold text-slate-800 sm:mx-0 lg:text-base">
          {benefits.map(benefit => (
            <li key={benefit} className="flex items-start gap-2">
              <span aria-hidden="true" className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-teal-700 text-xs font-black text-white lg:mt-1">✓</span>
              <span>{benefit}</span>
            </li>
          ))}
        </ul>
      </div>
      <svg aria-hidden="true" className="h-24 w-auto shrink-0 sm:h-auto sm:w-[30%] sm:max-w-[290px]" viewBox="0 0 300 180">
        <path fill={accent} d="M47 116C30 42 92 8 151 26S248 18 261 76S222 162 143 162S56 155 47 116Z"/>
        <ellipse cx="150" cy="156" rx="80" ry="8" fill="#19346b" opacity=".11"/>
        <path stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 8" fill="none" d="M8 110Q21 33 97 111T226 99T292 62"/>
        <g stroke="#19346b" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" fill="none" transform="translate(78 14) rotate(-8 72 72) scale(4)">
          {icons[title]}
        </g>
        <path fill="#ffbe26" stroke="#fff" strokeWidth="3" strokeLinejoin="round" d="m53 27 7 13 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2Z"/>
        <path fill="#f26271" d="M249 97q-25-20-22-29t22-2q18-15 21 0t-21 31"/>
        <path fill="#fff" d="m70 114 5 13 12 4-12 4-5 13-5-13-12-4 12-4Z"/>
        <circle cx="224" cy="29" r="6" fill="#20b695"/><circle cx="265" cy="128" r="8" fill="#ff9656"/>
      </svg>
    </header>
  </>;
}
