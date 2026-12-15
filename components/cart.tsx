'use client';
import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
export function AddToCart({productId,country}:{productId:string,country:string}){const [busy,setBusy]=useState(false);async function checkout(){setBusy(true);try{const res=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({country,productIds:[productId]})});const data=await res.json();if(!res.ok)throw new Error(data.error||'Checkout unavailable');window.location.href=data.url}catch(err){alert(err instanceof Error?err.message:'Checkout unavailable');setBusy(false)}}return <button disabled={busy} className="btn gap-2" onClick={checkout}><ShoppingBag size={18}/>{busy?'Opening checkout…':'Buy & download'}</button>}
