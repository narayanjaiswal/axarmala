import type { Prisma } from '@prisma/client';

/** Country whose price is shown when a product has no price for the visitor's country. */
export const PRICE_FALLBACK_COUNTRY = 'us';

/** Prisma filter: the product has a price for the country, or a USD fallback price. */
export function hasPriceFor(country: string): Prisma.ProductWhereInput {
  return { prices: { some: { enabled: true, countryCode: { in: [country, PRICE_FALLBACK_COUNTRY] } } } };
}

/** Prisma include for the country price plus the USD fallback price. */
export function pricesFor(country: string) {
  return {
    prices: {
      where: { enabled: true, countryCode: { in: [country, PRICE_FALLBACK_COUNTRY] } },
      include: { country: true },
    },
  } satisfies Prisma.ProductInclude;
}

/** Picks the visitor's country price, falling back to the US (USD) price. */
export function pickPrice<P extends { countryCode: string }>(prices: P[], country: string): P | undefined {
  return prices.find(p => p.countryCode === country) ?? prices.find(p => p.countryCode === PRICE_FALLBACK_COUNTRY);
}
