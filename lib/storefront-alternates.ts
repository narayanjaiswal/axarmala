import { cache } from 'react';
import { db } from './db';
import { FALLBACK_COUNTRY } from './store-country';

const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://axarmala.com').origin;

// Share one country lookup between the layout and metadata for each request.
export const enabledStorefronts = cache(async () => {
  const rows = await db.country.findMany({
    where: { enabled: true }, select: { code: true }, orderBy: { name: 'asc' },
  });
  return rows.map(row => row.code).filter(code => /^[a-z]{2}$/.test(code));
});

export async function storefrontAlternates(country: string, suffix = '') {
  const codes = await enabledStorefronts();
  if (!codes.includes(country)) return undefined;
  const href = (code: string) => origin + '/' + code + suffix;
  const languages: Record<string, string> = {};
  for (const code of codes) languages['en-' + code.toUpperCase()] = href(code);
  languages['x-default'] = href(codes.includes(FALLBACK_COUNTRY) ? FALLBACK_COUNTRY : codes[0]);
  return { canonical: href(country), languages };
}
