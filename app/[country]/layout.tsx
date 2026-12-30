import {notFound,redirect} from 'next/navigation';import {headers} from 'next/headers';import {enabledStorefronts} from '@/lib/storefront-alternates';import {Header} from '@/components/header';import {Footer} from '@/components/footer';import {resolveStoreCountry} from '@/lib/store-country';
export default async function StoreLayout({children,params}:{children:React.ReactNode;params:Promise<{country:string}>}){const {country}=await params;if (!(await enabledStorefronts()).includes(country.toLowerCase())) notFound();
// The country is read-only: visitors always shop in their detected storefront (USD fallback).
const store=await resolveStoreCountry();if(store!==country){const path=(await headers()).get('x-axarmala-path')||'/'+country;const rest=path.replace(/^\/[^/?]+/,'');redirect('/'+store+(rest.startsWith('/')||rest.startsWith('?')?rest:''))}
return <><Header country={country}/>{children}<Footer country={country}/></>}
