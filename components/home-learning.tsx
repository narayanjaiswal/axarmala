import Image from 'next/image';
import {learningIntro} from '@/lib/learning-intro';
import Link from 'next/link';
import {ArrowRight, FileDown} from 'lucide-react';

export function HomeLearning({country}:{country:string}){
  const shop='/'+country+'/learning-materials';
  return <section aria-labelledby="home-learning-title" className="section !pb-20">
    <div className="flex flex-col-reverse items-center gap-3 overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy via-[#153C80] to-[#086977] px-3 py-8 text-center min-[380px]:px-5 text-white shadow-lg sm:px-10 lg:flex-row lg:gap-8 lg:rounded-[3rem] lg:px-14 lg:py-12 lg:text-left">
      <div className="lg:w-3/5">
        <h2 id="home-learning-title" className="text-[1.48rem] min-[380px]:text-3xl font-black leading-tight tracking-tight sm:text-5xl xl:text-[3.4rem]">
          Learning at home,<br/>made <span className="relative inline-block text-lemon">joyful!
            <svg aria-hidden="true" viewBox="0 0 150 12" className="absolute -bottom-2 left-0 w-full fill-lemon"><path d="M1 9Q70-7 149 7Q152 11 146 10Q68 4 4 12Z"/></svg>
          </span>
        </h2>
        <p className="mx-auto mt-6 max-w-lg leading-relaxed text-blue-50 sm:text-lg lg:mx-0">{learningIntro}</p>
        <div className="mt-7 flex text-sm min-[380px]:text-base flex-col justify-center gap-3 sm:flex-row sm:flex-wrap lg:justify-start">
          <Link href={shop} className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-lemon px-2 min-[380px]:px-5 py-3 font-extrabold text-navy focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-white">
            Shop learning materials <ArrowRight aria-hidden size={19} className="motion-safe:transition-transform group-hover:translate-x-1"/>
          </Link>
          <Link href={'/'+country+'/free-worksheets'} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/50 bg-white/10 px-5 py-3 font-bold text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-white">
            <FileDown aria-hidden size={18}/> Free worksheets
          </Link>
        </div>
      </div>
      <div className="flex justify-center lg:w-2/5"><Image alt="" src="/home-storybook.svg" width={420} height={320} unoptimized className="h-auto w-full max-w-[14rem] lg:max-w-md"/></div>
    </div>
  </section>;
}
