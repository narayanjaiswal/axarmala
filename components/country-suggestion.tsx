'use client';

import { useState } from 'react';

export function CountrySuggestion({local, name}: {local: string; name: string}) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  function switchCountry() {
    const url = new URL(window.location.href);
    url.pathname = url.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '/' + local);
    window.location.assign(url.href);
  }

  return <aside aria-label="Storefront suggestion" className="bg-teal-50 px-4 py-3 text-sm text-navy">
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center">
      <span>Checkout uses pricing for {name}. You can review the total before payment.</span>
      <button type="button" className="rounded-full bg-teal-800 px-4 py-2 font-bold text-white" onClick={switchCountry}>
        Switch to {name}
      </button>
      <button type="button" className="py-2 font-semibold underline" onClick={() => setDismissed(true)}>
        Continue browsing
      </button>
    </div>
  </aside>;
}
