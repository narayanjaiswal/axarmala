import { permanentRedirect } from 'next/navigation';
import { Catalogue, type CatalogueProps } from '@/components/catalogue';
import { categoryPaths } from '@/lib/categories';

export default async function Shop(props: CatalogueProps) {
  const {country} = await props.params;
  const {kind, ...rest} = await props.searchParams;
  if (!kind || kind === 'BOOKS' || kind === 'FREE' || kind === 'BUNDLE') {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(rest)) {
      if (Array.isArray(value)) value.forEach(v => query.append(key,v));
      else if (value) query.set(key,value);
    }
    const path = kind === 'BOOKS' || kind === 'FREE' || kind === 'BUNDLE' ? categoryPaths[kind] : categoryPaths.ALL;
    permanentRedirect('/'+country+'/'+path+(query.size ? '?'+query : ''));
  }
  return <Catalogue {...props}/>;
}
