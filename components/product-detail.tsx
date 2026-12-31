import { HomeLearning } from './home-learning';
import { storefrontAlternates } from '@/lib/storefront-alternates';
import { Heart, BookOpen } from 'lucide-react';
import {bookSkills,skills} from '@/lib/book-skills';
import {ensureLearning} from '@/lib/product-learning';
import {discountPercent} from './discount-badge';
import {digitalRate} from '@/lib/digital';
import {addBook} from '@/lib/add-book';
import {reader} from '@/lib/worksheet-access';
import {WorksheetDownloads} from '@/components/worksheet-downloads';
import {freeWorksheets} from '@/lib/free-worksheets';
import { productPath, productSection } from '@/lib/product-path';
import { getUser } from '@/lib/auth';
import { BookGallery } from '@/components/book-gallery';
import {readGallery} from '@/lib/product-gallery';
import { cache } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import Link from 'next/link';
import { ProductActions } from '@/components/product-actions';
import { db } from '@/lib/db';
import { ProductPrice } from '@/components/product-price';
import { ProductCard } from '@/components/product-card';
import { hasPriceFor, pickPrice, pricesFor } from '@/lib/pricing';

export type Props = {searchParams:Promise<Record<string,string|string[]|undefined>>;params:Promise<{country:string;slug:string}>};
const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://axarmala.com';
const details = cache(async (country:string,slug:string,preview:boolean) => {
  const sheet=freeWorksheets(country).find(item=>item.slug===slug);
  if(!sheet) await ensureLearning();
  const p = sheet ?? await db.product.findUnique({where:{slug},include:{...pricesFor(country),learningInfo:true}});
  if (!p || (!p.published && (!preview || !(await getUser())?.isAdmin))) notFound();
  const price = pickPrice<{countryCode:string;amount:number;compareAt:number|null;country:{currency:string}}>(p.prices,country);
  const url = new URL(productPath(country,p),base).href;
  const image = p.coverUrl ? new URL(p.coverUrl,base).href : undefined;
  const format = {EBOOK:'E-book',WORKBOOK:'Workbook',WORKSHEET:'Worksheet',BUNDLE:'Book bundle'}[p.kind];
  const ages = 'Ages '+p.ageMin+'–'+p.ageMax;
  const bundle = p.kind === 'BUNDLE';
  const free = p.kind === 'WORKSHEET' && price?.amount === 0;
  const label = bundle ? 'Printable Workbook Bundle' : free ? 'Free PDF Worksheet' : 'Printable ' + format;
  const title = p.name + ' | ' + (bundle && /bundle/i.test(p.name) ? 'Printable Workbooks' : label) + ' · ' + ages;
  const pages = p.pages + (p.pages === 1 ? ' page' : ' pages');
  const intro = p.description.replace(/\s+/g,' ').trim();
  const summary = bundle
    ? p.subject + ' workbook bundle for ages ' + p.ageMin + '–' + p.ageMax + '. ' + pages + ' of printable activities. ' + intro
    : label + ' · ' + ages + ' · ' + pages + '. ' + intro;
  const description = summary.length > 160 ? summary.slice(0,157).replace(/\s+\S*$/,'')+'…' : summary;
  return {sheet,p,price,url,image,format,ages,title,description};
});

export async function generateMetadata({params,searchParams}:Props) {
  const {country,slug} = await params;
  const {title,description,url,image,p} = await details(country,slug,(await searchParams).preview==='1');
  if(!p.published || (await searchParams).preview === '1') return {title:'Draft preview',robots:{index:false,follow:false}};
  const images = image ? [{url:image,alt:p.name+' cover'}] : [];
  return {title,description,alternates:await storefrontAlternates(country,'/'+productSection(p.kind)+'/'+encodeURIComponent(p.slug)),
    openGraph:{title,description,url,images,siteName:'Axarmala.com',locale:'en_'+country.toUpperCase(),type:'website' as const},
    twitter:{card:'summary_large_image' as const,title,description,images}};
}

export default async function ProductDetail({params,searchParams,section}:Props & {section:string}) {
  const {country,slug} = await params;
  const {sheet,p,price,url,image,format,ages,description} = await details(country,slug,(await searchParams).preview==='1');
  if (section !== productSection(p.kind)) {
    const query = new URLSearchParams();
    for (const [key,value] of Object.entries(await searchParams)) {
      if (Array.isArray(value)) value.forEach(item => query.append(key,item));
      else if (value !== undefined) query.append(key,value);
    }
    permanentRedirect(productPath(country,p) + (query.size ? '?' + query.toString() : ''));
  }
  const selectedSkills=p.kind==='EBOOK'
    ? bookSkills('learningInfo' in p ? p.learningInfo?.skills : null,p.name,p.description,p.subject)
    : [];
  const gallery=readGallery(p.previewUrl);
  const candidates = p.kind === 'WORKSHEET' ? [] : await db.product.findMany({
    where: {
      published: true, kind: { in: ['EBOOK', 'WORKBOOK'] },
      id: { not: p.id }, pdfPath: { not: null }, ...hasPriceFor(country),
    },
    include: {
      ...pricesFor(country),
      _count: { select: { orderItems: { where: { amount: { gt: 0 }, order: { status: 'PAID' } } } } },
    },
    orderBy: [{ featured: 'desc' }, { name: 'asc' }],
  });
  const rankedBooks = candidates
    .filter(book => book.pdfPath && (pickPrice(book.prices, country)?.amount ?? 0) > 0)
    .sort((a, b) => b._count.orderItems - a._count.orderItems);
  const recommendations = rankedBooks.slice(0, 3);
  const ageMatches = rankedBooks.slice(3)
    .filter(book => book.ageMin <= p.ageMax && book.ageMax >= p.ageMin)
    .sort((a, b) =>
      (Math.abs(a.ageMin - p.ageMin) + Math.abs(a.ageMax - p.ageMax)) -
      (Math.abs(b.ageMin - p.ageMin) + Math.abs(b.ageMax - p.ageMax))
    )
    .slice(0, 3);
  const rate=p.kind==='WORKSHEET'?undefined:await digitalRate(country);
  const discount = discountPercent(price);
  const available = !!p.pdfPath && !!price && price.amount > 0;
  const currency = price?.country.currency.toUpperCase();
  const [categoryPath, categoryName] = p.kind === 'BUNDLE' ? ['bundled-books','Bundled Books']
    : p.kind === 'WORKSHEET' ? (price?.amount === 0 ? ['free-worksheets','Free Worksheets'] : ['learning-materials','Learning Materials'])
    : p.kind === 'WORKBOOK' ? ['learning-materials','Learning Materials'] : ['activity-books','Activity Books'];
  const categoryUrl = '/' + country + '/' + categoryPath;
  const breadcrumb = {
    '@context':'https://schema.org','@type':'BreadcrumbList',
    itemListElement: [
      {'@type':'ListItem',position:1,name:'Home',item:new URL('/'+country,base).href},
      {'@type':'ListItem',position:2,name:categoryName,item:new URL(categoryUrl,base).href},
      {'@type':'ListItem',position:3,name:p.name,item:url},
    ],
  };
  const schema = {
    '@context':'https://schema.org','@type':'Product',name:p.name,sku:p.id,
    url,image,description,category:p.kind==='BUNDLE'?'Printable Workbook Bundles':format,
    audience:{'@type':'PeopleAudience',suggestedMinAge:p.ageMin,suggestedMaxAge:p.ageMax},
    additionalProperty:[{'@type':'PropertyValue',name:'Subject',value:p.subject},
      {'@type':'PropertyValue',name:'Pages',value:p.pages}],
    brand:{'@type':'Brand',name:'Axarmala'},
    offers:available && price ? {'@type':'Offer',url,priceCurrency:currency,
      price:(price.amount/100).toFixed(2),availability:'https://schema.org/InStock'} : undefined
  };
  return <><main className="section min-h-[75vh]">
    {p.published && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify([breadcrumb,schema]).replace(/</g,'\\u003c')}}/>}
    {!p.published && <p className="mb-5 rounded-xl bg-amber-100 p-4 font-bold">Admin preview · Draft · Checkout disabled</p>}
    <nav aria-label="Breadcrumb" className="mb-7 flex flex-wrap gap-3 text-sm font-bold">
      <Link href={'/'+country}>Home</Link> ›
      <Link href={categoryUrl}>{categoryName}</Link> ›
      <span aria-current="page" className="break-words text-slate-600">{p.name}</span>
    </nav>
    <article className="grid items-start gap-8 lg:grid-cols-2 lg:gap-14">
      <div className={'mx-auto w-full min-w-0 max-w-xl rounded-2xl bg-gradient-to-br from-sky-100 via-emerald-50 to-amber-100 pb-6 text-center lg:max-w-none'+(sheet?' self-start px-3 pt-3 ring-1 ring-sky-100 sm:px-4 sm:pt-4':'')}>
        <BookGallery worksheet={!!sheet} key={p.id} name={p.name} cover={p.coverUrl} images={gallery.images}/>
        {gallery.sample && <a className="btn-secondary mt-7" href={gallery.sample} target="_blank" rel="noreferrer">Preview sample pages</a>}
      </div>
      <div className="min-w-0">
        <p className="font-extrabold text-teal-800">{p.subject} · {format}</p>
        <h1 className="my-4 break-words text-4xl font-extrabold leading-tight md:text-5xl">{p.name}</h1>
        <div className="mb-5">{rate&&price&&<span className="text-sm font-semibold">E-Book . Digital Book . E-Book + Digital Book</span>}<ProductPrice discount={discount} price={price} country={country}/></div>
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="pill bg-sky-100">{ages}</span>
          <span className="pill bg-amber-100">{p.pages===1?'1 page':p.pages+' pages'}</span>
          <span className="pill bg-emerald-100">{sheet?'18.5 cm × 25 cm · PNG & PDF':rate?'Online reading available':'Printable PDF'}</span>
        </div>
        <h2 className="mt-6 text-2xl font-bold">What Activity Your Kid Do</h2>
        <p className="mt-3 whitespace-pre-line break-words text-lg leading-relaxed text-slate-700">{p.description}</p>
        {'learningInfo' in p && p.learningInfo?.benefit && (
          <section className="mt-5 rounded-2xl bg-teal-50 p-5">
            <h2 className="text-xl font-bold text-teal-900">Why This Activity Critical to Your Kid&apos;s Learning</h2>
            <p className="mt-2 whitespace-pre-line break-words text-lg leading-relaxed text-slate-700">{p.learningInfo.benefit}</p>
          </section>
        )}
        {selectedSkills.length>0 && <section className="mt-6">
          <h2 className="text-2xl font-bold text-navy">Skills Your Child Will Practise</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {skills.filter(skill=>selectedSkills.includes(skill.id)).map(skill=>
              <li key={skill.id} className="rounded-2xl border border-sky-100 bg-sky-50 p-4">
                <strong className="text-navy"><span aria-hidden="true">{skill.icon}</span> {skill.name}</strong>
                <p className="mt-1 text-sm leading-6 text-slate-700">{skill.text}</p>
              </li>)}
          </ul>
        </section>}
        <p className="mt-5 font-semibold">Digital product. No physical item will be shipped.</p>
        <fieldset disabled={!p.published} className="card min-w-0 mt-6 p-5">
          {sheet ? <WorksheetDownloads slug={sheet.slug} initial={await reader()}/> : (available || (p.pdfPath && rate)) ? <>
            <ProductActions add={addBook} id={p.id} country={country} returnPath={productPath(country,p)} ready priced options={p.kind==='WORKSHEET'?undefined:{base:price&&price.amount>0?{amount:price.amount,country:{currency:price.country.currency}}:undefined,rate}}/>
            <p className="mt-4 text-sm text-slate-600">Pay by Card &amp; UPI with Stripe security. Find your purchase in your learning library after payment is confirmed.</p>
          </> : price?.amount === 0 ? <p>Free · Paid checkout does not apply.</p> :
            <ProductActions add={addBook} id={p.id} country={country} returnPath={productPath(country,p)} ready={false} priced={!!price}/>}
        </fieldset>
      </div>
    </article>
    {[
      { id: 'recommended-books', title: 'Parents loved these books as well', books: recommendations, Icon: Heart, colour: 'bg-rose-100 text-rose-600' },
      { id: 'age-matched-books', title: 'More books for this age', books: ageMatches, Icon: BookOpen, colour: 'bg-teal-100 text-teal-700' },
    ].map(({ id, title, books, Icon, colour }) => books.length > 0 && (
      <section key={id} aria-labelledby={id} className="mt-12 border-t border-teal-100 pt-8">
        <h2 id={id} className="mb-6 flex items-center gap-3 text-2xl font-bold text-navy sm:text-3xl">
          <Icon aria-hidden="true" className={'h-11 w-11 shrink-0 rounded-2xl p-2 ' + colour} />
          {title}
        </h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {books.map(book => (
            <ProductCard key={book.id} product={book} country={country} />
          ))}
        </div>
      </section>
    ))}
  </main>
  <HomeLearning country={country} /></>;
}
