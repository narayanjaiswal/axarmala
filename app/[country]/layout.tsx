import { notFound } from 'next/navigation';
import { enabledStorefronts } from '@/lib/storefront-alternates';
import { resolveStoreCountry } from '@/lib/store-country';
import { DEFAULT_COUNTRIES } from '@/lib/countries';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { CountrySuggestion } from '@/components/country-suggestion';

export default async function StoreLayout({children, params}: {
  children: React.ReactNode;
  params: Promise<{country: string}>;
}) {
  const {country} = await params;
  const codes = await enabledStorefronts();
  if (!codes.includes(country)) notFound();

  // The URL controls browsing. Geolocation only suggests a switch here.
  const local = await resolveStoreCountry();
  const localName = DEFAULT_COUNTRIES.find(c => c.code === local)?.name ?? local.toUpperCase();
  return <>
    <Header country={country}/>
    {local !== country && codes.includes(local) &&
      <CountrySuggestion local={local} name={localName} />}
    {children}
    <Footer country={country}/>
  </>;
}
