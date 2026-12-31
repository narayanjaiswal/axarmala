import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://axarmala.com').origin;
  // Keep noindex pages crawlable so search engines can read their response headers.
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/checkout', '/api/webhook'] },
    sitemap: origin + '/sitemap.xml',
  };
}
