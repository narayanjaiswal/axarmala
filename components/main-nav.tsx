'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

export type NavItem = { label: string; href: string };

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
    <nav aria-label="Main" className="mx-auto max-w-7xl px-5 md:px-10">
      <ul className="-mx-2 flex flex-wrap gap-1 whitespace-nowrap py-2 text-sm font-semibold md:gap-3">
        {items.map(item => {
          const active = isActive(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={'inline-block rounded-full px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange ' + (active ? 'bg-white text-orange shadow-sm' : 'text-navy hover:bg-white')}
              >
                {item.label}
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
