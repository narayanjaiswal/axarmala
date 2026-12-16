'use client';
import { openCheckout } from '@/lib/hosted-checkout';
import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';

export function Checkout({ country, ids, label, returnPath }: { country:string; ids:string[]; label:string; returnPath?:string }) {
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  async function checkout() {
    setBusy(true);
    setError('');
    try {
      await openCheckout({country,productIds:ids,source:returnPath ? 'product' : 'cart'});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Please try again.');
      setBusy(false);
    }
  }
  return <div className="flex-1">
    <button type="button" disabled={busy} className="btn !px-2 w-full gap-2 !bg-[#c2410c] hover:!bg-[#9a3412]" onClick={checkout}>
      <ShoppingBag size={19} aria-hidden/>{busy ? 'Opening Stripe…' : label}
    </button>
    {error && <p role="alert" className="mt-2 text-red-800">{error}</p>}
  </div>;
}
