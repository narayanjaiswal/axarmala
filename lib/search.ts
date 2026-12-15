import type { Prisma, ProductKind } from '@prisma/client';
import { db } from '@/lib/db';
import { hasPriceFor, pricesFor } from '@/lib/pricing';

export const PRODUCT_KINDS: ProductKind[] = ['EBOOK', 'WORKSHEET', 'WORKBOOK', 'BUNDLE'];

/** Maps a search word such as "worksheets" or "e-book" to the product formats it names. */
function kindsForTerm(term: string): ProductKind[] {
  const word = term.toLowerCase().replace(/[^a-z]/g, '').replace(/s$/, '');
  if (word.length < 3) return [];
  return PRODUCT_KINDS.filter(kind => kind.toLowerCase().includes(word));
}

/**
 * Builds a product filter where every word of the query must appear in the
 * product name, description or subject, or name its format (e-book, worksheet…).
 */
export function searchWhere(query: string): Prisma.ProductWhereInput {
  const terms = query.trim().split(/\s+/).filter(Boolean).slice(0, 8);
  return {
    AND: terms.map(term => {
      const kinds = kindsForTerm(term);
      return {
        OR: [
          { name: { contains: term, mode: 'insensitive' } },
          { description: { contains: term, mode: 'insensitive' } },
          { subject: { contains: term, mode: 'insensitive' } },
          ...(kinds.length ? [{ kind: { in: kinds } }] : []),
        ],
      } satisfies Prisma.ProductWhereInput;
    }),
  };
}

export function searchProducts(country: string, { q, kind, take }: { q?: string; kind?: string; take?: number }) {
  const query = q?.trim().slice(0, 100);
  return db.product.findMany({
    where: {
      published: true,
      ...(kind && PRODUCT_KINDS.includes(kind as ProductKind) ? { kind: kind as ProductKind } : {}),
      ...(query ? searchWhere(query) : {}),
      ...hasPriceFor(country),
    },
    include: pricesFor(country),
    orderBy: query ? [{ featured: 'desc' }, { createdAt: 'desc' }] : { createdAt: 'desc' },
    take,
  });
}
