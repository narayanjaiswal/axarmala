import Link from 'next/link';
import { skills } from '@/lib/book-skills';

export const metadata = {
  title: 'Little Activities. Big Learning Benefits | Axarmala',
  description: 'Explore 10 Axarmala subjects and see how children practise memory, reasoning, creativity and empathy through activities you can try together.',
};

const subjects = [
  [
    "🔍",
    "General Learning",
    "Memory, observation, classification and curiosity",
    "Study a picture of a kitchen, then cover it. Ask your child to name what they remember, group the objects by use and explain why a cup might belong in two groups."
  ],
  [
    "📖",
    "English Language",
    "Language processing, comprehension and expression",
    "Read a story up to a surprising moment. Ask your child to explain what happened in their own words and pick the sentence that gave them a clue."
  ],
  [
    "🪷",
    "Hindi Language",
    "Memory, symbol recognition and language processing",
    "Find क in कमल (lotus) and कलम (pen). Say both words aloud, cover them and invite your child to write the letter that makes the first sound."
  ],
  [
    "💬",
    "French Language",
    "Vocabulary, recall and language flexibility",
    "Point to a cat and say “un chat”. Turn the page, ask your child to recall the French word, then take turns naming other animals in French and your home language."
  ],
  [
    "🧮",
    "Maths",
    "Numerical thinking, reasoning and problem-solving",
    "Draw eight strawberries on two plates. Ask your child to share them equally, then move one berry and work out how to make the plates equal again."
  ],
  [
    "🌱",
    "Science",
    "Observation, prediction and critical thinking",
    "Ask which will melt first, an ice cube in the sun or one in the shade. Draw what happens to each after five minutes and compare the drawings with the prediction."
  ],
  [
    "🎨",
    "Art & Craft",
    "Creativity, spatial awareness and motor coordination",
    "Turn paper triangles and circles into an animal. Let your child rotate the pieces to find a place for each one, then glue them down and draw the details."
  ],
  [
    "📷",
    "Photography",
    "Visual perception, attention, creativity and decision-making",
    "Photograph a toy from above and from floor level. Ask your child to pick the photo that makes the toy look bigger and explain what changed in the frame."
  ],
  [
    "🧩",
    "Reasoning",
    "Logical thinking, pattern recognition and planning",
    "Draw a repeating row of two dots and a star. Ask your child to describe the rule and plan the next three marks before picking up the pencil."
  ],
  [
    "🤝",
    "Moral Education",
    "Empathy, judgement and social understanding",
    "Imagine two friends who both want the last red crayon. Ask how each friend might feel, then act out two solutions and discuss which feels fair to both."
  ]
] as const;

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
      <Link className="inline-block rounded-xl bg-lemon px-6 py-3 font-bold text-navy" href={home+'/shop?kind=FREE'}>Choose a free worksheet →</Link>
    </section>
    <p className="mt-6 text-center text-sm text-slate-600">Further reading for parents · <a className="text-teal-800 underline" href="https://developingchild.harvard.edu/resources/handouts-tools/activities-guide-enhancing-and-practicing-executive-function-skills/">Harvard Center on the Developing Child’s guide to practising executive function skills</a></p>
  </main>;
}
