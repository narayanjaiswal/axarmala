import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { icons } from './menu-icons';

import { categoryPaths } from '@/lib/categories';

const choices = [
  {
    title: 'Activity Books', kind: 'BOOKS', prompt: 'Practise a skill',
    description: 'Pick a topic your child loves, from tracing letters to solving number puzzles.',
    action: 'Browse activity books', theme: 'bg-sky-100 border-sky-200', ink: 'text-sky-800', button: 'bg-sky-800',
  },
  {
    title: 'Bundled Books', kind: 'BUNDLE', prompt: 'Plan the week',
    description: 'Choose a set of related books and let your child pick a different activity each day.',
    action: 'Explore book bundles', theme: 'bg-violet-100 border-violet-200', ink: 'text-violet-800', button: 'bg-violet-800',
  },
  {
    title: 'Free Worksheets', kind: 'FREE', prompt: 'Try one page',
    description: 'Find a quick activity for a quiet moment. Sign in to download a free PDF or image.',
    action: 'Find a free worksheet', theme: 'bg-amber-100 border-amber-200', ink: 'text-amber-900', button: 'bg-teal-800',
  },
] as const;

export function LearningStyles({country}:{country:string}) {
  return (
    <section aria-labelledby="learning-styles" className="section">
      <h2 id="learning-styles" className="text-center text-3xl font-black text-navy sm:text-4xl">Explore by learning style</h2>
      <p className="mx-auto mt-3 max-w-xl text-center text-slate-600">What would you like to do with your child today?</p>
      <div className="mt-7 grid gap-5 md:grid-cols-3">
        {choices.map(({title,kind,prompt,description,action,theme,ink,button})=>(
          <Link key={kind} href={`/${country}/${categoryPaths[kind]}`}
            className={`group flex flex-col overflow-hidden rounded-3xl border-2 shadow-sm hover:shadow-lg focus-visible:outline-offset-4 focus-visible:outline-teal-700 motion-safe:transition motion-safe:hover:-translate-y-1 ${theme}`}>
            <div className="flex items-center justify-between gap-2 px-5 md:flex-col-reverse md:gap-0 md:pb-4">
              <span className={`rounded-full bg-white/90 px-3 py-1 text-sm font-extrabold ${ink}`}>{prompt}</span>
              <svg aria-hidden="true" viewBox="0 0 250 140" className="w-[45%] max-w-[170px] md:w-full md:max-w-[240px]">
                <circle cx="125" cy="71" r="56" fill="#fff" opacity=".68"/>
                <path d="M9 95Q42 24 91 84T180 80Q217 33 241 58" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeDasharray="3 8" fill="none"/>
                <path d="m48 23 5 12 13 1-10 9 3 13-11-7-12 7 3-13-10-9 14-1Z" fill="#ffbe26" stroke="white" strokeWidth="3" strokeLinejoin="round"/>
                <path d="m201 81 5 14 14 5-14 5-5 14-5-14-14-5 14-5Z" fill="#ff725e"/>
                <circle cx="60" cy="107" r="6" fill="#21b595"/><circle cx="191" cy="31" r="5" fill="#9b72eb"/>
                <g transform="translate(71 16) scale(3)" fill="none" stroke="#19346b" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
                  <g className="origin-center -rotate-6 motion-safe:transition-transform group-hover:rotate-0" style={{transformBox:'fill-box'}}>{icons[title]}</g>
                </g>
              </svg>
            </div>
            <div className="flex flex-1 flex-col rounded-t-[1.35rem] bg-white p-5 lg:p-6">
              <h3 className="text-xl font-black text-navy lg:text-2xl">{title}</h3>
              <p className="mb-5 mt-2 flex-1 leading-relaxed text-slate-600">{description}</p>
              <span className={`flex min-h-12 items-center justify-between gap-2 rounded-2xl px-4 py-2 text-sm font-extrabold text-white lg:text-base ${button}`}>
                {action}<ArrowRight aria-hidden="true" size={19} className="shrink-0 motion-safe:transition-transform group-hover:translate-x-1"/>
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
