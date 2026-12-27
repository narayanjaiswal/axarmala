import Link from 'next/link';
import { skills } from '@/lib/book-skills';

export const metadata = {
  title: 'Little Activities. Big Learning Benefits | Axarmala',
  description: 'Explore eight skills children can practise with Axarmala Activity Books, with simple activities and questions to try together at home.',
};

const activities: Record<string, [string,string]> = {
  focus: ['Make a pattern with two stars and a moon. Cover the page and ask your child to draw it from memory. They have to remember both the shapes and their order.', 'What came just before the moon?'],
  reason: ['Turn a page of shapes sideways. Finding a triangle that now points down gives your child a reason to count its sides instead of relying on which way it points.', 'How do you know it’s still a triangle?'],
  solve: ['Trace a maze with a finger before using a pencil. At a dead end, let your child go back to the last fork and choose a different route.', 'Where could you try another path?'],
  create: ['Start with one circle on a drawing page. Take turns turning copies of it into different things, from a bicycle wheel to a tiny planet. Your child gets to imagine several answers to the same challenge.', 'What could this circle become under the sea?'],
  language: ['After a short story, invite your child to retell it to a favourite toy. Choosing words to explain the problem and its solution gives them practice putting events in order.', 'What did the character do first, and why?'],
  motor: ['Follow a curved line with a finger, then trace it with a pencil. Your child coordinates what their eyes see with how far and how fast their hand moves.', 'Where did you slow down to stay on the line?'],
  social: ['In a story about sharing, pause when a child is left out. Imagine the scene from each character’s point of view, then act out a kind response together.', 'What could you say to invite them to play?'],
  confidence: ['Let your child pick a workbook page. Do one example together, then let them lead the next one. Notice a specific step they managed on their own.', 'Which part could you teach me now?'],
};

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
      <Link className="btn mt-6 inline-block" href={home+'/shop?kind=BOOKS'}>Explore Activity Books →</Link>
    </header>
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
      <Link className="inline-block rounded-xl bg-lemon px-6 py-3 font-bold text-navy" href={home+'/shop?kind=FREE'}>Choose a free worksheet →</Link>
    </section>
    <p className="mt-6 text-center text-sm text-slate-600">Further reading for parents · <a className="text-teal-800 underline" href="https://developingchild.harvard.edu/resources/handouts-tools/activities-guide-enhancing-and-practicing-executive-function-skills/">Harvard Center on the Developing Child’s guide to practising executive function skills</a></p>
  </main>;
}
