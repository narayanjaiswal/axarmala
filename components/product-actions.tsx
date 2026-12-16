import { ShoppingCart, ShoppingBag } from 'lucide-react';
import { updateCart } from '@/lib/cart';
import { Checkout } from './cart';

export function ProductActions({ id, country, slug, ready, priced }: {
  id:string; country:string; slug:string; ready:boolean; priced:boolean;
}) {
  return <>
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2">
      <form action={updateCart.bind(null,id,true)}>
        <button className="btn-secondary w-full gap-1 !px-2">
          <ShoppingCart size={17} aria-hidden/>Add to Cart
        </button>
      </form>
      {ready ? <Checkout country={country} ids={[id]} label="Buy Now" returnPath={`/${country}/products/${slug}`}/>
        : <button disabled className="btn w-full gap-2 !bg-slate-500 !px-2 disabled:cursor-not-allowed">
          <ShoppingBag size={17} aria-hidden/>Buy Now
        </button>}
    </div>
    {!ready && <p className="mt-2 text-sm text-slate-600">
      {priced ? 'Checkout opens when the PDF is ready.' : 'Save to cart while pricing is pending.'}
    </p>}
  </>;
}
