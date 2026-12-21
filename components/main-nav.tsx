'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

import {icons} from './menu-icons';
export type NavItem = { label: keyof typeof icons; href: string };

function ActiveAwareLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const kind = useSearchParams().get('kind');
  return <Links items={items} isActive={href => {
    const [path, query] = href.split('?');
    const hrefKind = new URLSearchParams(query).get('kind');
    return path === pathname && hrefKind === kind;
  }} />;
}

function Links({ items, isActive }: { items: NavItem[]; isActive: (href: string) => boolean }) {
  return (
    <nav aria-label="Main" className="mx-auto max-w-7xl px-2 md:px-6">
      <ul className="grid grid-cols-2 gap-2 py-2.5 text-base font-extrabold leading-tight sm:text-lg lg:flex lg:flex-wrap lg:justify-center lg:gap-1 xl:gap-4 xl:text-xl">
        {items.map(item => {
          const active = isActive(item.href);
          return (
            <li key={item.href} className={item.label === 'DoodleSprout' ? 'col-span-2' : undefined}>
              <Link
                href={item.href}
                {...(item.label === 'DoodleSprout' ? {
                  target:'_blank', rel:'noopener noreferrer', prefetch:false,
                  'aria-label':'DoodleSprout worksheet maker (opens in a new tab)'
                } : {})}
                aria-current={active ? 'page' : undefined}
                className={'group flex min-h-11 h-full items-center justify-center gap-1 rounded-2xl px-1 py-2 text-center text-navy sm:gap-2 sm:px-4 lg:px-2 xl:px-4 lg:rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-orange ' + (active ? 'bg-lemon shadow-sm ring-1 ring-amber-400' : item.label === 'DoodleSprout' ? 'bg-teal-100 ring-1 ring-teal-200 hover:bg-teal-200' : 'bg-white/80 lg:bg-transparent hover:bg-white lg:hover:bg-white')}
              >
                <svg aria-hidden="true" viewBox="0 0 36 36" className="h-7 w-7 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-rotate-6 sm:h-9 sm:w-9" stroke="#19346b" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" fill="none">
                  {icons[item.label]}
                </svg>
                <span style={{ fontFamily: 'var(--font-heading), system-ui, sans-serif' }}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function MainNav({ items, static: isStatic }: { items: NavItem[]; static?: boolean }) {
  return isStatic ? <Links items={items} isActive={() => false} /> : <ActiveAwareLinks items={items} />;
}
