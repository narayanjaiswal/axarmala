import { redirect } from 'next/navigation';
import { resolveStoreCountry } from '@/lib/store-country';

export default async function BlogRedirect() {
  redirect('/' + (await resolveStoreCountry()) + '/blog');
}
