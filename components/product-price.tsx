import { DiscountBadge } from './discount-badge';
import { money } from '@/lib/countries';

type Price = { amount:number; compareAt:number|null; country:{ currency:string } };

export function ProductPrice({ price, country, discount=0 }: { discount?:number; price:Price|undefined; country:string }) {
  if (!price) return <p className="mt-2 font-bold text-slate-600">Price pending</p>;
  const currency = price.country.currency.toUpperCase();
  const previous = price.compareAt;
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums">
      <strong className="text-2xl font-extrabold text-teal-800">
        <span className="sr-only">Price </span>
        {price.amount === 0 ? 'Free' : money(price.amount,currency,country)+' '+currency}
      </strong>
      {previous !== null && previous > price.amount && <>
        <del className="text-sm text-slate-600">
          <span className="sr-only">Original price </span>
          {money(previous,currency,country)}
        </del>
        <span className="inline-flex items-center gap-2">
          <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-bold text-navy">
            Save {money(previous-price.amount,currency,country)}
          </span>
          {discount > 0 && <span className="w-16 shrink-0 [container-type:inline-size]"><DiscountBadge card discount={discount}/></span>}
        </span>
      </>}
    </p>
  );
}
