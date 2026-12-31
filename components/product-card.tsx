import {DiscountBadge, discountPercent} from './discount-badge';
import {addBook} from '@/lib/add-book';
import { productPath } from '@/lib/product-path';
import Link from 'next/link';
import { ProductPrice } from '@/components/product-price';
import { pickPrice } from '@/lib/pricing';
import { ProductActions } from './product-actions';

type CardProduct={id:string;slug:string;name:string;description:string;kind:string;ageMin:number;ageMax:number;pages:number;pdfPath:string|null;coverUrl:string|null;prices:{countryCode:string;amount:number;compareAt:number|null;country:{currency:string}}[]};

export function ProductCard({product,country}:{product:CardProduct;country:string}) {
  const price = pickPrice(product.prices,country);
  const worksheet = product.kind==='WORKSHEET' && price?.amount===0;
  const href = productPath(country,product);
  return <article className="card mx-auto flex w-full min-w-0 max-w-sm flex-col overflow-hidden">
    <Link prefetch={false} href={href} aria-label={`View details for ${product.name}`}
      className="group flex flex-1 flex-col focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy">
      <div className={'relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-gradient-to-br '+(worksheet?'flex items-center justify-center from-sky-100 via-emerald-50 to-amber-100':'from-sky-50 via-white to-amber-50')}>
        {product.coverUrl ? (
          <img loading="lazy" decoding="async" src={product.coverUrl} alt={product.name + ' cover'}
            className={worksheet?'h-[94%] w-auto rounded-md bg-white object-contain shadow-md ring-1 ring-slate-900/10 motion-safe:transition-transform motion-safe:group-hover:scale-[1.025]':'absolute inset-0 h-full w-full object-cover object-top'} />
        ) : (
          <span aria-hidden className="absolute inset-0 grid place-items-center text-7xl">📚</span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 [container-type:inline-size]">
          <div className="flex min-w-0 flex-col">
            <span className="mb-2 w-fit rounded-full bg-sky-100 px-3 py-1 text-xs font-bold">Ages {product.ageMin}–{product.ageMax}</span>
        <p className="text-sm font-bold text-teal-800">{product.kind==='EBOOK'?'E-book':product.kind.toLowerCase()} · {product.pages===1?'1 page':product.pages+' pages'}</p>
          </div>
          <DiscountBadge card discount={discountPercent(price)} />
        </div>
        <h2 className="mt-2 break-words text-xl font-extrabold text-navy group-hover:underline">{product.name}</h2>
        <ProductPrice price={price} country={country}/>
        <p className="mb-3 mt-2 line-clamp-2 break-words text-sm text-slate-600">{product.description}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-navy">View details →</span>
        </div>
      </div>
    </Link>
    {price?.amount !== 0 && <div className="px-2 pb-4">
      {product.kind!=='WORKSHEET'&&<p className="mb-2 text-center text-xs font-bold text-slate-600">E-Book · <Link prefetch={false} className="underline" href={href}>Choose format</Link></p>}
      <ProductActions add={addBook} id={product.id} country={country} returnPath={href}
        ready={!!product.pdfPath && !!price && price.amount>0} priced={!!price}/>
    </div>}
  </article>;
}
