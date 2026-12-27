import Link from 'next/link';
import {ArrowRight, FileDown} from 'lucide-react';

function Storybook(){
  return <svg viewBox="0 0 420 320" aria-hidden="true" className="w-full max-w-[14rem] lg:max-w-md" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="219" cy="166" r="147" fill="#fff" opacity=".055"/>
    <ellipse cx="214" cy="289" rx="161" ry="13" fill="#071D50" opacity=".45"/>
    <path d="M41 151C-5 64 135 84 97 126S44 18 278 64" stroke="#99DDEB" strokeWidth="3" strokeDasharray="5 9"/>
    <g transform="rotate(-10 302 53)">
      <path fill="#FFF6DA" d="M246 47L371 21 310 102 294 64Z"/>
      <path fill="#80DAE5" d="M294 64L371 21 284 76 277 93Z"/>
      <path fill="#42AABF" d="M277 93L294 64 300 78Z"/>
    </g>
    <g fill="#FFD35A">
      <path d="M198 64Q204 59 209 68L221 92 249 96Q259 98 252 107L232 127 237 155Q238 165 228 160L202 147 177 160Q167 165 169 153L173 127 153 107Q146 98 157 96L185 92Z"/>
      <path d="M55 25Q56 48 77 49Q57 51 55 74Q52 52 33 49Q52 46 55 25M365 111Q367 132 386 134Q367 137 365 157Q362 136 344 134Q362 131 365 111"/>
    </g>
    <g stroke="#102B66" strokeWidth="5"><path d="M187 113v4m30-4v4m-22 9q7 8 14 0"/></g>
    <path stroke="#FF9874" strokeWidth="7" d="M176 122h5m43 0h5"/>
    <path stroke="#64E2CE" strokeWidth="6" d="M121 148l-12-17m166 22 18-20M25 202l-8 13m382-37-12 10"/>
    <circle cx="319" cy="112" r="6" fill="#FF9371"/><circle cx="143" cy="50" r="5" fill="#72E3CA"/>
    <path fill="#FF8561" stroke="#FD704F" strokeWidth="9" d="M35 183Q119 160 210 203Q286 159 384 181L372 268Q289 248 210 290Q132 251 48 269Z"/>
    <path fill="#FFDA91" d="M41 174Q128 151 210 197Q291 154 378 173L365 259Q284 242 210 282Q132 242 55 259Z"/>
    <path fill="#FFFAE9" d="M50 160Q134 139 210 190L210 276Q142 231 62 250Z"/>
    <path fill="#FFF1CC" d="M210 190Q293 139 369 160L357 250Q282 231 210 276Z"/>
    <path stroke="#DDB976" strokeWidth="3" d="M210 192v80"/>
    <path stroke="#91ADCD" strokeWidth="6" d="M82 183q47-6 100 18m-98 2q48-4 95 18m-92 2q25-2 53 6M242 201q46-22 99-18m-98 38q49-23 94-18m-94 38q23-12 48-16"/>
    <path fill="#19BFA9" d="M291 243l25-2-4 50-12-12-14 10Z"/>
  </svg>;
}

export function HomeLearning({country}:{country:string}){
  const shop='/'+country+'/shop';
  return <section aria-labelledby="home-learning-title" className="section !pb-20">
    <div className="flex flex-col-reverse items-center gap-3 overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy via-[#153C80] to-[#086977] px-3 py-8 text-center min-[380px]:px-5 text-white shadow-lg sm:px-10 lg:flex-row lg:gap-8 lg:rounded-[3rem] lg:px-14 lg:py-12 lg:text-left">
      <div className="lg:w-3/5">
        <h2 id="home-learning-title" className="text-[1.48rem] min-[380px]:text-3xl font-black leading-tight tracking-tight sm:text-5xl xl:text-[3.4rem]">
          Learning at home,<br/>made <span className="relative inline-block text-lemon">joyful!
            <svg aria-hidden="true" viewBox="0 0 150 12" className="absolute -bottom-2 left-0 w-full fill-lemon"><path d="M1 9Q70-7 149 7Q152 11 146 10Q68 4 4 12Z"/></svg>
          </span>
        </h2>
        <p className="mx-auto mt-6 max-w-lg leading-relaxed text-blue-50 sm:text-lg lg:mx-0">Let your child pick a puzzle, a story or a drawing challenge. Print a page or open a digital book and try it together.</p>
        <div className="mt-7 flex text-sm min-[380px]:text-base flex-col justify-center gap-3 sm:flex-row sm:flex-wrap lg:justify-start">
          <Link href={shop} className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-lemon px-2 min-[380px]:px-5 py-3 font-extrabold text-navy focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-white">
            Shop learning materials <ArrowRight aria-hidden size={19} className="motion-safe:transition-transform group-hover:translate-x-1"/>
          </Link>
          <Link href={shop+'?kind=FREE'} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/50 bg-white/10 px-5 py-3 font-bold text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-white">
            <FileDown aria-hidden size={18}/> Free worksheets
          </Link>
        </div>
      </div>
      <div className="flex justify-center lg:w-2/5"><Storybook/></div>
    </div>
  </section>;
}
