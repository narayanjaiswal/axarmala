import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://axarmala.com').origin;
  return { rules: { userAgent: '*', allow: '/' }, sitemap: origin + '/sitemap.xml' };
}
