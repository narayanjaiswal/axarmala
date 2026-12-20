export function discountPercent(price?: {amount:number; compareAt:number|null} | null) {
  return price && price.amount > 0 && price.compareAt != null && price.compareAt > price.amount
    ? Math.min(99, Math.round(100 * (price.compareAt - price.amount) / price.compareAt))
    : 0;
}

export function DiscountBadge({discount,card=false}:{discount:number;card?:boolean}) {
  if (!discount) return null;
  return (
    <span className={'pointer-events-none grid aspect-square rotate-6 place-items-center text-[#19346b] drop-shadow-[0_3px_4px_rgba(25,52,107,0.28)] ' +
          (card ? 'relative w-16 shrink-0' : 'relative w-20 shrink-0 sm:w-24')}
          style={{fontFamily:'var(--font-heading), system-ui, sans-serif'}}>
          <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
            <path d="M50 6 Q63 -2 72 12 Q88 12 88 28 Q102 37 94 50 Q102 63 88 72 Q88 88 72 88 Q63 102 50 94 Q37 102 28 88 Q12 88 12 72 Q-2 63 6 50 Q-2 37 12 28 Q12 12 28 12 Q37 -2 50 6Z"
              fill="#ffda57" stroke="white" strokeWidth="4" />
            <circle cx="50" cy="50" r="37" fill="none" stroke="#c35b16" strokeWidth="1.7" strokeDasharray="3 4" strokeLinecap="round"/>
            <path fill="#a63426" d="M50 16l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>
          </svg>
          <span className="relative flex flex-col items-center pt-1 font-black leading-none">
            <span className={card ? 'text-[clamp(1rem,4.8cqw,1.375rem)] tracking-tight' : 'text-xl sm:text-2xl tracking-tight !leading-none'}>{discount}%</span>
            <span className={'mt-0.5 tracking-widest text-[#982e24] ' + (card ? 'text-[clamp(0.625rem,2.6cqw,0.75rem)]' : 'text-xs sm:text-sm !leading-none')}>OFF</span>
          </span>
        </span>
  );
}
