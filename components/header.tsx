import { Suspense } from 'react';
import { Globe } from 'lucide-react';
import { db } from '@/lib/db';
import { Logo } from './logo';
import { getUser } from '@/lib/auth';
import { HeaderSearch } from './header-search';
import { MainNav, type NavItem } from './main-nav';

export async function Header({ country }: { country: string }) {
  const [store, user] = await Promise.all([db.country.findUnique({ where: { code: country } }), getUser()]);
  const name = store?.name ?? country.toUpperCase();
  const currency = (store?.currency ?? 'usd').toUpperCase();
  const items: NavItem[] = [
    { label: 'Home', href: '/' + country },
    { label: 'Shop all', href: '/' + country + '/shop' },
    { label: 'Worksheets', href: '/' + country + '/shop?kind=WORKSHEET' },
    { label: 'Workbooks', href: '/' + country + '/shop?kind=WORKBOOK' },
    user ? { label: 'My downloads', href: '/account' } : { label: 'Sign in', href: '/login' },
  ];
  return (
    <header className="border-b border-amber-100 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-3 md:gap-x-6 px-5 py-4 md:flex-nowrap md:px-10">
        <Logo href={'/' + country} />
        <div className="order-last w-full md:order-none md:max-w-xl md:flex-1">
          <HeaderSearch country={country} />
        </div>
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
      </div>
      <div className="border-t border-amber-100 bg-cream/60">
        <Suspense fallback={<MainNav items={items} static />}>
          <MainNav items={items} />
        </Suspense>
      </div>
    </header>
  );
}
