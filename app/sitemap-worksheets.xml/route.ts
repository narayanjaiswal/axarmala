import { storeSitemap } from '@/lib/store-sitemaps';

export const dynamic = 'force-dynamic';

export function GET() {
  return storeSitemap('worksheets');
}
