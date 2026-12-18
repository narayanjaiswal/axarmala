import {storeFilters} from '@/lib/store-filters';
import Link from 'next/link';
import { Suspense } from 'react';
import { Globe } from 'lucide-react';
import { db } from '@/lib/db';
import { Logo } from './logo';
import { getUser } from '@/lib/auth';
import { HeaderSearch } from './header-search';
import { MainNav, type NavItem } from './main-nav';

export async function Header({ country }: { country: string }) {
  const [store, user, filters] = await Promise.all([db.country.findUnique({ where: { code: country } }), getUser(), storeFilters(country)]);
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
    <header className="border-b border-amber-100 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-3 px-3 py-3 sm:justify-between sm:px-5 lg:flex-nowrap lg:gap-x-6 lg:px-10">
        <Logo priority href={'/' + country} />
        <div className="flex w-full flex-wrap items-center justify-center gap-3 sm:w-auto">
        <span
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-amber-200 bg-cream px-3 py-2 text-sm font-semibold text-navy"
          title={`Prices shown for ${name} in ${currency}`}
        >
          <Globe size={16} aria-hidden="true" className="text-orange" />
          <span className="sr-only">Shopping from {name}, prices in {currency}</span>
          <span aria-hidden="true" className="hidden sm:inline">{name}</span>
          <span aria-hidden="true" className="sm:hidden">{country.toUpperCase()}</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span aria-hidden="true">{currency}</span>
        </span>
        <Link href={'/' + country + '/cart'} className="font-bold text-navy hover:underline">🛒 Cart</Link>
        <Link className="text-sm font-bold text-navy hover:underline" href={user ? '/account' : '/login'}>
          {user ? 'My downloads' : 'Sign in'}
        </Link>
        </div>
      </div>
      <div className="border-t border-amber-100 bg-cream/60">
        <Suspense fallback={<MainNav items={items} static />}>
          <MainNav items={items} />
        </Suspense>
      </div>
      <Suspense fallback={null}>
        <HeaderSearch country={country} subjects={filters.subjects} languages={filters.languages}/>
      </Suspense>
    </header>
  );
}
