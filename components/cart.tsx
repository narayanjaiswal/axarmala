'use client';
import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';

export function Checkout({ country, ids, label, returnPath }: { country:string; ids:string[]; label:string; returnPath?:string }) {
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  async function checkout() {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/checkout', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({country,productIds:ids})
      });
      if (res.status === 401) {
        sessionStorage.setItem('axarmala-return', returnPath || location.pathname);
        location.assign('/login');
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || 'Checkout unavailable');
      location.assign(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
      setBusy(false);
    }
  }
  return <div className="flex-1">
    <button type="button" disabled={busy} className="btn !px-2 w-full gap-2 !bg-[#c2410c] hover:!bg-[#9a3412]" onClick={checkout}>
      <ShoppingBag size={19} aria-hidden/>{busy ? 'Opening checkout…' : label}
    </button>
    {error && <p role="alert" className="mt-2 text-red-800">{error}</p>}
  </div>;
}
