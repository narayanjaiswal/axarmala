import { sitemapIndex } from '@/lib/store-sitemaps';

export const dynamic = 'force-dynamic';

export function GET() {
  return sitemapIndex();
}
