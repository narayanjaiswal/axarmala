import Link from 'next/link';
import { Suspense } from 'react';
import { Globe, ShoppingCart, UserRound, FolderDown, Sparkles } from 'lucide-react';
import { db } from '@/lib/db';
import { Logo } from './logo';
import { getUser } from '@/lib/auth';
import { MainNav, type NavItem } from './main-nav';

export async function Header({ country }: { country: string }) {
  const [store, user] = await Promise.all([db.country.findUnique({ where: { code: country } }), getUser()]);
  const name = store?.name ?? country.toUpperCase();
  const currency = (store?.currency ?? 'usd').toUpperCase();
  const items: NavItem[] = [
    { label: 'Home', href: '/' + country },
    { label: 'All Books', href: '/' + country + '/shop?kind=BOOKS' },
    { label: 'Bundled Books', href: '/' + country + '/shop?kind=BUNDLE' },
    { label: 'Free Worksheets', href: '/' + country + '/shop?kind=FREE' },
    { label: 'DoodleSprout', href: 'https://doodlesprout-worksheet-studio.chalkylapis128.chatgpt.site' },
  ];
  return (
    <header className="border-b border-amber-200/70 bg-white shadow-[0_4px_16px_rgba(16,43,102,0.05)]">
      <div aria-hidden="true" className="h-1 bg-[linear-gradient(90deg,#ff8061_0_20%,#ffd35a_20%_40%,#50c9aa_40%_60%,#65b5ed_60%_80%,#aa91ed_80%)]" />
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-2 px-3 py-2 sm:py-3 md:justify-between sm:px-5 lg:flex-nowrap lg:gap-x-6 lg:px-10">
        <div className="flex items-center gap-6">
          <Logo priority href={'/' + country} />
          <div className="hidden items-center gap-2 border-l-2 border-dashed border-amber-200 pl-6 text-base font-extrabold leading-tight text-navy lg:flex" style={{fontFamily:'var(--font-heading), system-ui, sans-serif'}}>
            <Sparkles aria-hidden="true" className="text-amber-500" size={22}/>
            <span>Little minds,<br/><span className="text-teal-700">big discoveries</span></span>
          </div>
        </div>
        <div className="flex w-full flex-wrap items-center justify-center gap-2 md:w-auto sm:gap-3 max-[360px]:gap-1">
        <span
          className="inline-flex shrink-0 items-center gap-1.5 px-1 py-2 text-xs font-bold text-slate-600 sm:gap-2 sm:px-3 sm:text-sm"
          title={`Prices shown for ${name} in ${currency}`}
        >
          <Globe size={16} aria-hidden="true" className="text-teal-700" />
          <span className="sr-only">Shopping from {name}, prices in {currency}</span>
          <span aria-hidden="true" className="hidden md:inline">{name}</span>
          <span aria-hidden="true" className="md:hidden">{country.toUpperCase()}</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span aria-hidden="true">{currency}</span>
        </span>
        <Link href={'/' + country + '/cart'} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-amber-300 bg-cream px-3 max-[360px]:px-2 max-[360px]:text-xs text-sm font-extrabold text-navy transition-colors hover:bg-amber-100 focus-visible:ring-2 focus-visible:ring-orange sm:px-5 sm:text-base"><ShoppingCart size={19} aria-hidden="true"/> Cart</Link>
        <Link className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-navy px-3 max-[360px]:px-2 max-[360px]:text-xs text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-blue-900 focus-visible:ring-2 focus-visible:ring-orange sm:px-5 sm:text-base" href={user ? '/account' : '/login'}>
          {user ? <FolderDown size={18} aria-hidden="true"/> : <UserRound size={18} aria-hidden="true"/>}
          {user ? 'My downloads' : 'Sign in'}
        </Link>
        </div>
      </div>
      <div className="border-t border-amber-100 bg-gradient-to-r from-amber-50 via-cream to-teal-50">
        <Suspense fallback={<MainNav items={items} static />}>
          <MainNav items={items} />
        </Suspense>
      </div>
    </header>
  );
}
