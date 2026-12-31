import { Catalogue, categoryMetadata, type CatalogueProps } from '@/components/catalogue';

export function generateMetadata(props: CatalogueProps) {
  return categoryMetadata(props, 'BUNDLE');
}

export default function Page(props: CatalogueProps) {
  return <Catalogue {...props} category="BUNDLE"/>;
}
