import { NextRequest, NextResponse } from 'next/server';
import { searchProducts } from '@/lib/search';
import { resolveStoreCountry } from '@/lib/store-country';
import { pickPrice } from '@/lib/pricing';
import { money } from '@/lib/countries';

export const runtime = 'nodejs';

/** Product suggestions for the header search box, priced for the visitor's country. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() ?? '';
  const country = await resolveStoreCountry();
  if (!q) return NextResponse.json({ country, results: [] });
  try {
    const products = await searchProducts(country, { q, take: 6 });
    const results = products.flatMap(p => {
      const price = pickPrice(p.prices, country);
      if (!price) return [];
      return [{
        id: p.id,
        name: p.name,
        kind: p.kind,
        href: `/${country}/products/${p.slug}`,
        coverUrl: p.coverUrl,
        price: money(price.amount, price.country.currency, country),
      }];
    });
    return NextResponse.json({ country, results }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) {
    console.error('search', error);
    return NextResponse.json({ error: 'Search is unavailable right now.' }, { status: 500 });
  }
}
