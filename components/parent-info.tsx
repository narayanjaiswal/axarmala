import Link from 'next/link';
import { BookOpen, MessagesSquare, Plus, Sparkles } from 'lucide-react';

export function ParentInfo({country}:{country:string}) {
  const questions = [
  ['How do I choose a book for my child?',
    'Start with the age range on the book, then look through “Inside the book”. If your child can try the first activity with a little help, it’s a good place to start.'],
  ['Will I receive a printed book?',
    'Each book is a digital PDF. You can open it on a phone, tablet or computer. No physical book will be posted.'],
  ['Where can I find my purchase?',
    <>After payment, sign in with the email address you used at checkout and open <Link className="font-bold text-teal-800 underline" href="/account">My downloads</Link>.</>],
  ['Can I print just one activity?',
    'Yes. Open the PDF, choose Print and enter the page number you want. For free worksheets, select “Actual Size” (100%) to print at 18.5 cm × 25 cm.'],
  ['Can we try an activity for free?',
    <>Visit <Link className="font-bold text-teal-800 underline" href={`/${country}/shop?kind=FREE`}>Free Worksheets</Link> to find a printable activity you can try together.</>],
] as const;

  return <div className="section grid gap-6 lg:grid-cols-[1.15fr_1fr]">
    <section aria-labelledby="parent-faq" className="card p-5 sm:p-8">
      <div className="mb-4 flex items-center gap-3">
        <MessagesSquare className="shrink-0 text-teal-700" size={30} aria-hidden/>
        <h2 id="parent-faq" className="text-2xl font-black text-navy sm:text-3xl">Questions parents ask</h2>
      </div>
      <div className="divide-y divide-slate-200">
        {questions.map(([question,answer],i)=>
          <details key={question} open={i===0} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold text-navy focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
              {question}
              <Plus size={20} className="shrink-0 text-teal-700 group-open:rotate-45" aria-hidden/>
            </summary>
            <p className="pb-4 leading-7 text-slate-700">{answer}</p>
          </details>)}
      </div>
    </section>
    <section aria-labelledby="about-axarmala" className="flex flex-col items-start rounded-3xl bg-sky-100 p-6 text-navy sm:p-9">
      <div className="relative mb-5 rounded-2xl bg-white p-4 text-teal-700">
        <BookOpen size={36} aria-hidden/>
        <Sparkles size={26} className="absolute -right-3 -top-2 text-amber-600" aria-hidden/>
      </div>
      <h2 id="about-axarmala" className="text-3xl font-black">About Us</h2>
      <p className="mt-4 leading-7">At Axarmala, we make colourful e-books, workbooks and printable worksheets for families who want to learn together at home.</p>
      <p className="mb-6 mt-3 leading-7">A page about shapes might send you hunting for circles in the kitchen. A clock activity might start a conversation about bedtime. We design activities that children can take from the page into their everyday lives.</p>
      <Link className="mt-auto font-extrabold text-teal-900 underline underline-offset-4" href={`/${country}/shop?kind=BOOKS`}>Explore Activity Books →</Link>
    </section>
  </div>;
}
