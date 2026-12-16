import Link from 'next/link';
import { money } from '@/lib/countries';
import { pickPrice } from '@/lib/pricing';
import { ProductActions } from './product-actions';

type CardProduct={id:string;slug:string;name:string;description:string;kind:string;ageMin:number;ageMax:number;pages:number;pdfPath:string|null;coverUrl:string|null;prices:{countryCode:string;amount:number;compareAt:number|null;country:{currency:string}}[]};

export function ProductCard({product,country}:{product:CardProduct;country:string}) {
  const price = pickPrice(product.prices,country);
  const href = `/${country}/products/${product.slug}`;
  return <article className="card flex min-w-0 flex-col overflow-hidden">
    <Link href={href} aria-label={`View details for ${product.name}`}
      className="group flex flex-1 flex-col focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy">
      <div className="relative flex h-64 items-center justify-center bg-gradient-to-br from-sky-100 via-rose-50 to-yellow-100">
        {product.coverUrl ? <img src={product.coverUrl} alt="" className="h-full w-full object-contain"/>
          : <span aria-hidden className="text-7xl">📚</span>}
        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold">Ages {product.ageMin}–{product.ageMax}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm font-bold text-teal-800">{product.kind==='EBOOK'?'E-book':product.kind.toLowerCase()} · {product.pages} pages</p>
        <h2 className="mt-2 break-words text-xl font-extrabold text-navy group-hover:underline">{product.name}</h2>
        <p className="mb-4 mt-2 line-clamp-2 break-words text-sm text-slate-600">{product.description}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
          {price && <div className="text-lg font-extrabold">
            {price.amount===0?'Free':money(price.amount,price.country.currency,country)+' '+price.country.currency.toUpperCase()}
            {price.compareAt && price.compareAt>price.amount ? <del className="ml-2 text-sm text-slate-500">{money(price.compareAt,price.country.currency,country)}</del>:null}
          </div>}
          <span className="text-sm font-bold text-navy">View details →</span>
        </div>
      </div>
    </Link>
    {price?.amount !== 0 && <div className="px-4 pb-5">
      <ProductActions id={product.id} country={country} slug={product.slug}
        ready={!!product.pdfPath && !!price && price.amount>0} priced={!!price}/>
    </div>}
  </article>;
}
