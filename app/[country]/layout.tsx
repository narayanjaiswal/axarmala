import {notFound,redirect} from 'next/navigation';import {headers} from 'next/headers';import {db} from '@/lib/db';import {Header} from '@/components/header';import {Footer} from '@/components/footer';import {resolveStoreCountry} from '@/lib/store-country';
export default async function StoreLayout({children,params}:{children:React.ReactNode;params:Promise<{country:string}>}){const {country}=await params;const enabled=await db.country.findUnique({where:{code:country.toLowerCase()}});if(!enabled?.enabled)notFound();
// The country is read-only: visitors always shop in their detected storefront (USD fallback).
const store=await resolveStoreCountry();if(store!==country){const path=(await headers()).get('x-axarmala-path')||'/'+country;const rest=path.replace(/^\/[^/?]+/,'');redirect('/'+store+(rest.startsWith('/')||rest.startsWith('?')?rest:''))}
return <><Header country={country}/>{children}<Footer country={country}/></>}
