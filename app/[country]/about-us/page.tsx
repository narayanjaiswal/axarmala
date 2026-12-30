import { storefrontAlternates } from '@/lib/storefront-alternates';
import { activities, subjects } from '@/lib/learning-activities';
import { skills } from '@/lib/book-skills';
import Link from 'next/link';
import { BookOpen, Layers, PencilLine, Sprout } from 'lucide-react';
import { HomeLearning } from '@/components/home-learning';

const pageMetadata = {
  title: 'About Us | Axarmala',
  description: 'Discover the meaning of Axarmala and explore eight skills children can practise through activity books, with simple ideas for families across ten subjects.',
};

export async function generateMetadata({params}:{params:Promise<{country:string}>}) {
  return { ...pageMetadata, alternates: await storefrontAlternates((await params).country, '/about-us') };
}

export default async function AboutUs({params}:{params:Promise<{country:string}>}) {
  const {country}=await params;
  const home='/'+country;
  const resources=[
    {name:'Activity Books',icon:BookOpen,colour:'bg-teal-50',href:home+'/shop?kind=BOOKS',text:'Follow a favourite subject from page to page. Try a number puzzle, practise handwriting or explore a science question.'},
    {name:'Bundled Books',icon:Layers,colour:'bg-amber-50',href:home+'/shop?kind=BUNDLE',text:'Choose a collection of books together. Let your child decide which one to open first and what to explore next.'},
    {name:'Free Worksheets',icon:PencilLine,colour:'bg-sky-50',href:home+'/shop?kind=FREE',text:'Try one page before choosing a book. Sign in to download a PDF or image, with activities in English, Hindi and French.'},
    {name:'DoodleSprout',icon:Sprout,colour:'bg-violet-50',href:'/doodlesprout',text:'Make a tracing sheet for your child. Pick letters, numbers or shapes, preview the page and print it at home.'},
  ];
  return <>
    <main className="section text-navy">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm font-bold">
        <Link className="text-teal-800 hover:underline" href={home}>Home</Link>
        <span aria-hidden="true"> › </span><span aria-current="page">About Us</span>
      </nav>
      <header className="rounded-[2rem] bg-gradient-to-br from-sky-100 via-teal-50 to-amber-100 px-5 py-10 text-center sm:p-14">
        <p className="text-sm font-extrabold uppercase tracking-widest text-teal-800">About Axarmala.com</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-6xl">Little minds, <span className="text-teal-800">big discoveries</span></h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8">We make activity books and worksheets that give children a chance to try an idea, make a mistake and explain what they discovered to someone they love.</p>
      </header>
      <section className="my-12 grid items-center gap-7 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 className="text-3xl font-black">A garland of letters</h2>
          <p className="mt-4 leading-7">Axarmala is our way of writing <strong>Aksharamala</strong> <span lang="hi">(अक्षरमाला)</span>. This Sanskrit word, also used in other Indian languages, means “alphabet” or, literally, “a garland of letters”.</p>
          <p className="mt-3 leading-7"><strong>Akshara <span lang="sa">(अक्षर)</span></strong> means a letter or syllable. <strong>Mala <span lang="sa">(माला)</span></strong> means a garland or string. We like to think of each small discovery as another flower a child adds to that garland.</p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm sm:p-8">
          <div aria-hidden="true" className="relative mb-6 flex items-start justify-around">
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 100" preserveAspectRatio="none" fill="none"><path d="M0 14Q200 122 400 14" stroke="#0d9488" strokeWidth="3"/></svg>
            {['A','B','A','B','?'].map((letter,i)=><span key={i} className={'relative grid aspect-square w-[17%] max-w-16 place-items-center rounded-full text-2xl font-black sm:text-3xl '+['-rotate-12 bg-lemon','mt-6 bg-sky-200','mt-9 bg-lemon','mt-6 bg-sky-200','rotate-12 border-2 border-dashed border-teal-600 bg-teal-50'][i]}>{letter}</span>)}
          </div>
          <h3 className="text-xl font-extrabold">What comes next on Meera’s garland?</h3>
          <p className="mt-3 leading-7">Dad reads the pattern aloud. “A, B, A, B…” Meera writes an A. Then she draws two stars and a moon and asks Dad to continue. He draws another moon. “Wait!” she says. “We need two stars first.”</p>
          <p className="mt-3 leading-7">When Meera takes the teacher’s turn, she holds the pattern in mind, spots a mistake and explains the rule. Try swapping roles on your next page together.</p>
        </div>
      </section>
      <section aria-labelledby="how-we-learn" className="my-14 rounded-3xl bg-navy px-5 py-8 text-white sm:p-10">
        <h2 id="how-we-learn" className="text-3xl font-black">What happens in that little pause?</h2>
        <p className="mt-3 max-w-3xl leading-7 text-blue-100">Before Meera corrects Dad, she has to stop, remember the pattern and decide what belongs next. We want children to have time for that pause, whether they’re drawing a garland or finding a way through a maze.</p>
        <div className="mt-7 grid gap-6 md:grid-cols-3">
          <div>
            <h3 className="text-xl font-bold text-lemon">Working memory</h3>
            <p className="mt-2 leading-7">Meera keeps “two stars, one moon” in mind. In a maze, your child uses the same skill to remember which path led to a dead end.</p>
          </div>
          <div>
            <h3 className="text-xl font-bold text-lemon">Self-control</h3>
            <p className="mt-2 leading-7">At a fork in the maze, invite your child to pause the pencil and trace each route with a finger before choosing one.</p>
          </div>
          <div>
            <h3 className="text-xl font-bold text-lemon">Flexible thinking</h3>
            <p className="mt-2 leading-7">Meera switches from letters to shapes. When a route is blocked, your child can switch plans too. Ask, “What else could we try?”</p>
          </div>
        </div>
      </section>
      <section aria-labelledby="family-skills" className="my-14">
        <h2 id="family-skills" className="text-3xl font-black">Eight skills to practise together</h2>
        <p className="mt-3 max-w-3xl leading-7">Choose a skill for a short activity and a question to ask. Give your child a chance to show you how they found their answer, even if they take a different route from yours.</p>
        <div className="mt-6 grid items-start gap-3 md:grid-cols-2">
          {skills.map(({id,icon,name})=>{
            const [example,question]=activities[id];
            return <details key={id} className="group rounded-2xl border border-teal-100 bg-white open:bg-teal-50">
              <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl p-4 font-extrabold focus-visible:outline-teal-800 [&::-webkit-details-marker]:hidden">
                <span aria-hidden="true" className="text-2xl">{icon}</span>{name}
                <span aria-hidden="true" className="ml-auto text-2xl text-teal-800 group-open:rotate-45">+</span>
              </summary>
              <div className="px-5 pb-5 leading-7">
                <p>{example}</p>
                <p className="mt-3 rounded-xl bg-white p-3 font-bold text-teal-900">“{question}”</p>
              </div>
            </details>;
          })}
        </div>
      </section>
      <section aria-labelledby="subject-guide" className="my-14">
        <h2 id="subject-guide" className="text-3xl font-black">Start with what your child loves</h2>
        <p className="mt-3 max-w-3xl leading-7">A child who loves taking photos can practise noticing details by photographing a toy from two angles. A child who loves stories can practise empathy by imagining how each character feels.</p>
        <div className="my-5 rounded-2xl bg-amber-50">
          <h3 className="p-5 font-extrabold text-teal-900">Explore the skills behind {subjects.length} subjects</h3>
          <ul className="grid gap-5 px-5 pb-6 sm:grid-cols-2">
            {subjects.map(([icon,name,primary])=><li key={name}>
              <h4 className="font-extrabold"><span aria-hidden="true">{icon}</span> {name}</h4>
              <p className="mt-1 leading-6">{primary}</p>
            </li>)}
          </ul>
        </div>
        <Link className="font-bold text-teal-900 underline underline-offset-4" href={home+'/learning-benefits'}>Little Activities. Big Learning Benefits →</Link>
      </section>
      <section>
        <h2 className="text-3xl font-black">What would your child like to try?</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {resources.map(({name,icon:Icon,colour,href,text})=><Link key={name} href={href} className={'rounded-3xl p-6 focus-visible:outline-teal-800 '+colour}>
            <h3 className="flex items-center gap-3 text-xl font-extrabold"><Icon aria-hidden className="shrink-0"/>{name} <span aria-hidden>→</span></h3>
            <p className="mt-3 leading-7">{text}</p>
          </Link>)}
        </div>
        <p className="mx-auto mt-8 max-w-3xl text-center leading-7">For pencil practice, print your E-Book at <strong>Actual Size (100%)</strong> for an 18.5 × 25 cm page. For reading together on screen, open your Digital Book in <Link href="/account" className="font-bold text-teal-800 underline">My Library</Link>.</p>
      </section>
    </main>
    <HomeLearning country={country}/>
  </>;
}
