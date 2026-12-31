import { storefrontAlternates } from '@/lib/storefront-alternates';
import { activities, subjects } from '@/lib/learning-activities';
import Link from 'next/link';
import { skills } from '@/lib/book-skills';

const pageMetadata = {
  title: 'Little Activities. Big Learning Benefits | Axarmala',
  description: 'Explore 10 Axarmala subjects and see how children practise memory, reasoning, creativity and empathy through activities you can try together.',
};

export async function generateMetadata({params}:{params:Promise<{country:string}>}) {
  return { ...pageMetadata, alternates: await storefrontAlternates((await params).country, '/learning-benefits') };
}

export default async function LearningBenefits({params}:{params:Promise<{country:string}>}) {
  const {country}=await params;
  const home='/'+country;
  return <main className="section">
    <nav aria-label="Breadcrumb" className="mb-5 text-sm font-bold text-navy">
      <Link className="text-teal-800 hover:underline" href={home}>Home</Link>
      <span aria-hidden="true"> › </span><span aria-current="page">Learning benefits</span>
    </nav>
    <header className="rounded-3xl bg-gradient-to-br from-sky-100 via-teal-50 to-amber-50 px-5 py-10 text-center sm:p-14">
      <h1 className="text-4xl font-black text-navy sm:text-6xl">Little Activities.<br/><span className="text-teal-800">Big Learning Benefits</span></h1>
      <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-700">Your child reaches a dead end in a maze, pauses and tries another path. In that small moment, they’re practising how to stop, remember and rethink a plan.</p>
      <Link className="btn mt-6 inline-block" href={home+'/activity-books'}>Explore Activity Books →</Link>
    </header>
    <section aria-labelledby="subject-skills" className="my-10">
      <h2 id="subject-skills" className="text-center text-3xl font-black text-navy">What skills will your child practise in each subject?</h2>
      <p className="mx-auto mb-6 mt-3 max-w-2xl text-center leading-7 text-slate-700">Choose a subject to try a short activity together. As your child works through an Axarmala Activity Book, ask what they noticed and how they made their choices.</p>
      <div className="grid items-start gap-4 md:grid-cols-2">
        {subjects.map(([icon,name,primary,example])=>(
          <details key={name} className="group rounded-2xl border border-teal-100 bg-white shadow-sm open:border-teal-400 open:bg-teal-50">
            <summary className="flex cursor-pointer list-none items-start gap-3 rounded-2xl p-5 hover:bg-teal-50 focus-visible:outline-teal-700 [&::-webkit-details-marker]:hidden">
              <span aria-hidden="true" className="rounded-xl bg-amber-50 p-2 text-2xl">{icon}</span>
              <span className="flex-1">
                <span className="block text-xl font-extrabold text-navy">{name}</span>
                <span className="mt-1 block leading-6 text-slate-700">{primary}</span>
              </span>
              <span aria-hidden="true" className="text-2xl font-bold text-teal-800 group-open:hidden">+</span>
              <span aria-hidden="true" className="hidden text-2xl font-bold text-teal-800 group-open:block">−</span>
            </summary>
            <p className="mx-5 mb-5 border-t border-teal-200 pt-4 leading-7 text-slate-700"><strong className="block text-teal-900">Try it together</strong>{example}</p>
          </details>
        ))}
      </div>
    </section>
    <section className="mx-auto my-10 max-w-3xl">
      <h2 className="text-2xl font-black text-navy">What’s happening while your child plays?</h2>
      <p className="mt-3 leading-7 text-slate-700">Cognitive skills help children take in information and use it. In that maze, <strong>working memory</strong> helps them remember the route they tried. <strong>Self-control</strong> helps them pause before drawing another line. <strong>Flexible thinking</strong> helps them change their plan.</p>
      <p className="mt-3 leading-7 text-slate-700">Try one page from an Axarmala Activity Book together. Give your child time to think aloud before offering a clue. The way they explain a choice can tell you more than a tick beside the answer.</p>
    </section>
    <h2 className="mb-6 text-center text-3xl font-black text-navy">Eight skills to practise together</h2>
    <div className="grid gap-5 md:grid-cols-2">
      {skills.map(({id,icon,name},i)=>{
        const [example,question]=activities[id];
        return <article key={id} className={'flex flex-col rounded-3xl p-6 '+['bg-sky-50','bg-amber-50','bg-violet-50','bg-teal-50'][i%4]}>
          <h3 className="flex items-center gap-3 text-xl font-extrabold text-navy"><span aria-hidden="true" className="rounded-2xl bg-white p-2 text-2xl">{icon}</span>{name}</h3>
          <p className="mb-4 mt-3 leading-7 text-slate-700">{example}</p>
          <p className="mt-auto rounded-2xl bg-white p-4 font-bold text-teal-900">“{question}”</p>
        </article>;
      })}
    </div>
    <section className="mt-10 rounded-3xl bg-navy p-7 text-center text-white">
      <h2 className="text-2xl font-black">Start with one page</h2>
      <p className="my-4 text-blue-100">Let your child choose a topic. Try a free worksheet together, then look for the skills listed on each e-book page.</p>
      <Link className="inline-block rounded-xl bg-lemon px-6 py-3 font-bold text-navy" href={home+'/free-worksheets'}>Choose a free worksheet →</Link>
    </section>
    <p className="mt-6 text-center text-sm text-slate-600">Further reading for parents · <a className="text-teal-800 underline" href="https://developingchild.harvard.edu/resources/handouts-tools/activities-guide-enhancing-and-practicing-executive-function-skills/">Harvard Center on the Developing Child’s guide to practising executive function skills</a></p>
  </main>;
}
