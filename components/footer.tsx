import { FamilyBenefits } from './family-benefits';
import Link from 'next/link';
import { ArrowUpRight, BookOpen, Heart, Mail } from 'lucide-react';
import { Logo } from './logo';

export function Footer({country}:{country:string}) {
  const home = '/'+country;
  const groups = [
    {title:'Explore', links:[['Home',home],['Activity Books',home+'/shop?kind=BOOKS'],['Bundled Books',home+'/shop?kind=BUNDLE'],['Free Worksheets',home+'/shop?kind=FREE'],['Little Activities. Big Learning Benefits',home+'/learning-benefits']]},
    {title:'For parents', links:[['About Us',home+'/about-us'],['Blog',home+'/blog'],['My downloads','/account'],['Cart',home+'/cart']]}
  ];
  return <footer className="mt-8 bg-navy text-white">
    <div className="h-2 bg-[linear-gradient(to_right,#ff8550_25%,#ffda61_25%_50%,#54d6b5_50%_75%,#64c9ff_75%)]"/>
    <div className="mx-auto max-w-7xl px-5 pt-8 md:px-10">
      <FamilyBenefits footer/>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 pb-10 lg:grid-cols-[1.5fr_1fr_1fr_1.35fr]">
        <div className="col-span-2 flex min-w-0 flex-col items-center text-center lg:col-span-1 lg:justify-self-start">
          <div className="inline-flex max-w-full rounded-2xl bg-white p-2"><Logo href={home}/></div>
          <p className="mt-4 text-blue-100">Little minds. Big discoveries.</p>
        </div>
        {groups.map(group=><nav key={group.title} aria-label={'Footer '+group.title}>
          <h2 className="mb-3 text-xl font-bold text-amber-200">{group.title}</h2>
          {group.links.map(([label,href])=><Link key={label} href={href} className="flex w-fit items-center gap-2 py-2 font-semibold hover:underline">
            {label==='About Us' && <Heart size={18} aria-hidden/>}
            {label==='Blog' && <BookOpen size={18} aria-hidden/>}{label}
          </Link>)}
        </nav>)}
        <div className="col-span-2 lg:col-span-1">
          <h2 className="mb-3 text-xl font-bold text-amber-200">Need a hand?</h2>
          <p className="mb-4 text-blue-100">Get help with an order or download.</p>
          <a className="inline-flex items-center gap-2 font-bold underline underline-offset-4" href="mailto:care@axarmala.com"><Mail size={17} aria-hidden/>care@axarmala.com<ArrowUpRight size={16} aria-hidden/></a>
        </div>
      </div>
      <div className="flex flex-wrap justify-between gap-2 border-t border-white/20 py-6 text-sm text-blue-100">
        <span>© {new Date().getFullYear()} Axarmala.com</span><span>Printable Activity E-Book, Digital Book and Free Learning Material for Kids</span>
      </div>
    </div>
  </footer>;
}
