import { redirect } from 'next/navigation';
import { resolveStoreCountry } from '@/lib/store-country';

export const dynamic = 'force-dynamic';

export default async function Root() {
  redirect('/' + (await resolveStoreCountry()));
}
