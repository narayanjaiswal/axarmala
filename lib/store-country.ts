import { headers } from 'next/headers';
import { db } from '@/lib/db';

/** Country used when the visitor's location is unknown or not an enabled storefront. */
export const FALLBACK_COUNTRY = 'us';

function normalise(code: string | null | undefined) {
  const value = code?.trim().toLowerCase();
  return value && /^[a-z]{2}$/.test(value) ? value : undefined;
}

/**
 * Reads the visitor's country from the CDN geolocation headers.
 * Netlify sends `x-nf-geo` (base64 JSON) and `x-country`; the Vercel and
 * Cloudflare headers are kept so the store still works on those hosts.
 */
export function detectCountryCode(h: Headers): string | undefined {
  const geo = h.get('x-nf-geo');
  if (geo) {
    try {
      const parsed = JSON.parse(Buffer.from(geo, 'base64').toString('utf8'));
      const code = normalise(parsed?.country?.code);
      if (code) return code;
    } catch {
      // Ignore malformed geolocation data and try the other headers.
    }
  }
  return normalise(h.get('x-country')) || normalise(h.get('x-vercel-ip-country')) || normalise(h.get('cf-ipcountry'));
}

/**
 * The storefront country for the current request. Visitors cannot choose it:
 * it is the detected country when that storefront is enabled, otherwise the
 * United States (USD) storefront.
 */
export async function resolveStoreCountry(): Promise<string> {
  const detected = detectCountryCode(await headers());
  const candidates = [...new Set([detected, FALLBACK_COUNTRY].filter(Boolean) as string[])];
  const enabled = await db.country.findMany({ where: { code: { in: candidates }, enabled: true }, select: { code: true } });
  const codes = new Set(enabled.map(c => c.code));
  if (detected && codes.has(detected)) return detected;
  if (codes.has(FALLBACK_COUNTRY)) return FALLBACK_COUNTRY;
  // The US storefront has been disabled by an administrator: use any enabled storefront.
  const first = await db.country.findFirst({ where: { enabled: true }, orderBy: { name: 'asc' }, select: { code: true } });
  return first?.code ?? FALLBACK_COUNTRY;
}
