'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Search, X } from 'lucide-react';

type Result = { id: string; name: string; kind: string; href: string; coverUrl: string | null; price: string };
type Status = 'idle' | 'loading' | 'done' | 'error';

const KIND_LABEL: Record<string, string> = { EBOOK: 'E-book', WORKSHEET: 'Worksheet', WORKBOOK: 'Workbook', BUNDLE: 'Bundle' };

/**
 * Product search with live suggestions (WAI-ARIA combobox pattern).
 * Arrow keys move through suggestions, Enter opens the highlighted product or
 * the full results page, Escape closes the list and then clears the text.
 */
export function HeaderSearch({ country }: { country: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const onShop = pathname === `/${country}/shop`;
  const [query, setQuery] = useState(onShop ? params.get('q') ?? '' : '');
  const [results, setResults] = useState<Result[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const listId = `${id}-list`;
  const optionId = (i: number) => `${id}-option-${i}`;
  const trimmed = query.trim();

  // Keep the box in sync with the shop page's search when navigating.
  useEffect(() => {
    if (onShop) setQuery(params.get('q') ?? '');
  }, [onShop, params]);

  // Close the list after navigating to another page.
  useEffect(() => { setOpen(false); setActive(-1); }, [pathname, params]);

  useEffect(() => {
    if (!trimmed) { setResults([]); setStatus('idle'); return; }
    const controller = new AbortController();
    setStatus('loading');
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal });
        if (!res.ok) throw new Error('search failed');
        const data = await res.json();
        setResults(data.results ?? []);
        setActive(-1);
        setStatus('done');
      } catch (error) {
        if ((error as Error).name !== 'AbortError') { setResults([]); setStatus('error'); }
      }
    }, 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [trimmed]);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const shopHref = `/${country}/shop${trimmed ? `?q=${encodeURIComponent(trimmed)}` : ''}`;
  // Options: product suggestions followed by a "see all results" link.
  const optionCount = status === 'done' && results.length ? results.length + 1 : 0;
  const expanded = open && !!trimmed;

  function go(index: number) {
    setOpen(false);
    router.push(index >= 0 && index < results.length ? results[index].href : shopHref);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      if (!trimmed) return;
      event.preventDefault();
      setOpen(true);
      if (!optionCount) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      // Cycle through the options and back to the text box (-1).
      setActive(current => ((current + 1 + step + optionCount + 1) % (optionCount + 1)) - 1);
    } else if (event.key === 'Escape') {
      if (expanded) { event.preventDefault(); setOpen(false); setActive(-1); }
      else if (query) { event.preventDefault(); setQuery(''); }
    } else if (event.key === 'Enter' && expanded && active >= 0) {
      event.preventDefault();
      go(active);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <form
        role="search"
        action={`/${country}/shop`}
        method="GET"
        onSubmit={event => { event.preventDefault(); go(-1); }}
      >
        <label htmlFor={`${id}-input`} className="sr-only">Search learning materials</label>
        <div className="flex items-center rounded-full border border-amber-200 bg-cream focus-within:border-orange focus-within:ring-2 focus-within:ring-orange/30">
          <Search size={18} aria-hidden="true" className="ml-4 shrink-0 text-slate-400" />
          <input
            ref={inputRef}
            id={`${id}-input`}
            name="q"
            type="search"
            role="combobox"
            autoComplete="off"
            enterKeyHint="search"
            aria-autocomplete="list"
            aria-expanded={expanded}
            aria-controls={listId}
            aria-activedescendant={expanded && active >= 0 ? optionId(active) : undefined}
            placeholder="Search e-books, worksheets, topics…"
            value={query}
            maxLength={100}
            onChange={event => { setQuery(event.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-navy outline-none placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => { setQuery(''); setOpen(false); inputRef.current?.focus(); }}
              className="rounded-full p-1.5 text-slate-400 hover:text-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-orange"
              aria-label="Clear search"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
          <button type="submit" className="m-1 rounded-full bg-orange px-4 py-1.5 text-sm font-bold text-white hover:bg-[#e76312] focus:outline-none focus-visible:ring-2 focus-visible:ring-navy">
            Search
          </button>
        </div>
      </form>

      <div
        className={'absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-amber-100 bg-white shadow-xl ' + (expanded ? '' : 'hidden')}
      >
        <ul id={listId} role="listbox" aria-label="Product suggestions" className="max-h-[70vh] overflow-y-auto py-1">
          {status === 'done' && results.map((r, i) => (
            <li
              key={r.id}
              id={optionId(i)}
              role="option"
              aria-selected={active === i}
              onPointerDown={event => event.preventDefault()}
              onClick={() => go(i)}
              onMouseEnter={() => setActive(i)}
              className={'flex cursor-pointer items-center gap-3 px-4 py-2.5 ' + (active === i ? 'bg-cream' : '')}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-sky-100 to-yellow-100">
                {r.coverUrl ? <img src={r.coverUrl} alt="" className="h-full w-full object-cover" /> : <span aria-hidden="true">🌈</span>}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold text-navy">{r.name}</span>
                <span className="block text-xs font-semibold text-orange">{KIND_LABEL[r.kind] ?? r.kind}</span>
              </span>
              <span className="shrink-0 text-sm font-black text-navy">{r.price}</span>
            </li>
          ))}
          {optionCount > 0 && (
            <li
              id={optionId(results.length)}
              role="option"
              aria-selected={active === results.length}
              onPointerDown={event => event.preventDefault()}
              onClick={() => go(-1)}
              onMouseEnter={() => setActive(results.length)}
              className={'cursor-pointer border-t border-amber-100 px-4 py-3 text-sm font-bold text-orange ' + (active === results.length ? 'bg-cream' : '')}
            >
              See all results for “{trimmed}” →
            </li>
          )}
        </ul>
        {status === 'loading' && <p className="px-4 py-3 text-sm text-slate-500">Searching…</p>}
        {status === 'error' && <p className="px-4 py-3 text-sm text-slate-500">Search is unavailable right now. Press Enter to try the full search.</p>}
        {status === 'done' && !results.length && (
          <div className="px-4 py-4 text-sm text-slate-600">
            <p className="font-bold text-navy">No learning materials match “{trimmed}”.</p>
            <p className="mt-1">Try another word, such as a topic, “worksheet” or “e-book”.</p>
          </div>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {!trimmed || !open ? '' : status === 'loading' ? 'Searching' : status === 'done' ? (results.length ? `${results.length} suggestion${results.length === 1 ? '' : 's'} available. Use the up and down arrow keys to choose.` : 'No results found.') : status === 'error' ? 'Search is unavailable.' : ''}
      </p>
    </div>
  );
}
