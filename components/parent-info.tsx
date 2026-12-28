import Link from 'next/link';
import { BookOpen, MessagesSquare, Plus, Sparkles } from 'lucide-react';

export function ParentInfo({country}:{country:string}) {
  const linkStyle='font-bold text-teal-800 underline underline-offset-2';
  const questions = [
    ['How do I choose a book for my child?',
      'Start with the age range and subject. Look at the sample pages, where available, and check “Skills Your Child Will Practise”. Can your child try the first activity with a little help?'],
    ['Can we try an activity for free?',
      <>Yes. Choose a page from <Link className={linkStyle} href={`/${country}/shop?kind=FREE`}>Free Worksheets</Link>. If prompted, enter your email and the six-digit code we send you. Download a PDF or PNG without a password or payment.</>],
    ['Which book format should I choose?',
      <>Choose <strong>E-Book</strong> for a downloadable, printable PDF or <strong>Digital Book</strong> to read online. Choose <strong>E-Book + Digital Book</strong> for both. No printed book is shipped.</>],
    ['Can I make a worksheet for my child?',
      <>Use <Link className={linkStyle} href="/doodlesprout">DoodleSprout</Link> to choose letters, numbers or shapes for tracing. Preview the activity, then print it or save it as a PDF.</>],
    ['How do I pay for a book?',
      'Choose a format, then select Buy Now for one book or Add to cart to keep shopping. Stripe handles payment. Use the email address you want to use for your library.'],
    ['Where do I find my books after payment?',
      <>Once payment is confirmed, sign in with your checkout email and open <Link className={linkStyle} href="/account">My learning library</Link>. Choose Download PDF or Read Digital Book, depending on your purchase.</>],
    ['Can I print just one page?',
      'Yes. Open the PDF, select Print and enter the page number. For an 18.5 cm × 25 cm worksheet, choose Actual Size (100%) to keep the original dimensions.'],
    ['What if my book is missing from my library?',
      <>Check that you’re signed in with the email used at checkout. If payment was confirmed and the book is still missing, email <a className={linkStyle} href="mailto:care@axarmala.com">care@axarmala.com</a> with the book title and order reference.</>],
  ] as const;

  return <div className="section grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
    <section aria-labelledby="parent-faq" className="card min-w-0 p-5 sm:p-8">
      <div className="mb-4 flex items-center gap-3">
        <MessagesSquare className="shrink-0 text-teal-700" size={30} aria-hidden/>
        <h2 id="parent-faq" className="text-2xl font-black text-navy sm:text-3xl">Questions parents ask</h2>
      </div>
      <div className="divide-y divide-slate-200">
        {questions.map(([question,answer])=>
          <details key={question} open className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 font-bold text-navy focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
              {question}
              <Plus size={20} className="shrink-0 text-teal-700 group-open:rotate-45" aria-hidden/>
            </summary>
            <p className="pb-4 leading-6 text-slate-700 [overflow-wrap:anywhere]">{answer}</p>
          </details>)}
      </div>
    </section>
    <section aria-labelledby="about-axarmala" className="flex flex-col items-start rounded-3xl bg-sky-100 p-6 text-navy sm:p-9">
      <div className="relative mb-5 rounded-2xl bg-white p-4 text-teal-700">
        <BookOpen size={36} aria-hidden/>
        <Sparkles size={26} className="absolute -right-3 -top-2 text-amber-600" aria-hidden/>
      </div>
      <h2 id="about-axarmala" className="text-3xl font-black">About Us</h2>
      <p className="mt-4 leading-7">
        Axarmala is our way of writing <strong>Aksharamala (अक्षरमाला)</strong>, a Sanskrit word also used in other Indian languages. It means “alphabet” or, literally, “a garland of letters”.
      </p>
      <ul className="my-4 w-full space-y-2 rounded-2xl bg-white/75 p-4 leading-6">
        <li><strong>Akshara (अक्षर)</strong> means a letter or syllable. In Sanskrit, it also carries the idea of an imperishable sound.</li>
        <li><strong>Mala (माला)</strong> means a garland, string or series.</li>
      </ul>
      <h3 className="text-xl font-extrabold">What comes next on Meera’s garland?</h3>
      <p className="mt-2 leading-7">
        Meera picks a page from her Axarmala Activity Book. Dad prints it and reads the first row aloud. “A, B, A, B…” Meera traces the letters on the paper flowers and writes an A on the next one.
      </p>
      <p className="mt-3 leading-7">
        “My turn to make one!” she says. She draws two stars, then a moon, and repeats the pattern. Dad adds a moon to start the next group. “Wait!” Meera laughs. “We need two stars first.”
      </p>
      <h3 className="mt-5 text-xl font-extrabold">Why that little pause matters</h3>
      <p className="mt-2 leading-7">
        Meera uses <strong>attention</strong> to spot the mistake, <strong>working memory</strong> to hold the pattern in mind and <strong>flexible thinking</strong> to switch from letters to shapes. Children use these same skills to follow instructions and try a different approach when they get stuck.
      </p>
      <p className="mb-6 mt-3 leading-7">
        <strong>Try it together.</strong> Let your child choose a page. Do the first example together, then put down your pencil and ask, “How did you figure that out?” Let them teach you the next one.
      </p>
      <Link className="mt-6 font-extrabold text-teal-900 underline underline-offset-4" href={`/${country}/shop?kind=BOOKS`}>Explore Activity Books →</Link>
    </section>
  </div>;
}
