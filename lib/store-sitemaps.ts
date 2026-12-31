import { guides } from './worksheet-guides';
import { db } from './db';
import { productPath } from './product-path';
import { freeWorksheets } from './free-worksheets';
import { posts } from '../app/[country]/blog/posts';

const groups = ['pages', 'ebooks', 'worksheets', 'bundles', 'blog'] as const;
type Group = typeof groups[number];
export const siteOrigin = new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://axarmala.com').origin;

function xml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function documentResponse(root: 'sitemapindex' | 'urlset', entries: string[]) {
  return new Response([
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<' + root + ' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</' + root + '>',
  ].join('\n'), { headers: {
    'Content-Type': 'application/xml; charset=utf-8',
    'Cache-Control': 'no-store',
    'Netlify-CDN-Cache-Control': 'no-store',
  } });
}

export function sitemapIndex() {
  return documentResponse('sitemapindex', groups.map(group =>
    '<sitemap><loc>' + xml(siteOrigin + '/sitemap-' + group + '.xml') + '</loc></sitemap>'));
}

export async function storeSitemap(group: Group) {
  const countries = await db.country.findMany({
    where: { enabled: true }, select: { code: true }, orderBy: { code: 'asc' },
  });
  const urls = new Map<string, Date | undefined>();
  if (group === 'pages') {
    urls.set('/doodlesprout', undefined);
    // These are the primary navigation destinations, not arbitrary filter permutations.
    for (const { code } of countries) {
      for (const guide of guides) {
        if (guide.group !== 'india' || code === 'in') urls.set('/'+code+'/'+guide.path, undefined);
      }
      for (const suffix of ['', '/activity-books', '/bundled-books', '/free-worksheets',
        '/learning-materials', '/about-us', '/learning-benefits']) urls.set('/' + code + suffix, undefined);
    }
  } else if (group === 'blog') {
    for (const { code } of countries) {
      const base = '/' + code + '/blog';
      urls.set(base, undefined);
      for (const post of posts) urls.set(base + '/' + encodeURIComponent(post.slug), undefined);
    }
  } else {
    const products = await db.product.findMany({
      where: { published: true, kind: group === 'ebooks' ? { in: ['EBOOK', 'WORKBOOK'] }
        : group === 'bundles' ? 'BUNDLE' : 'WORKSHEET' },
      select: { slug: true, kind: true, updatedAt: true },
      orderBy: { slug: 'asc' },
    });
    // ProductDetail resolves built-in worksheets before database products with the same slug.
    const sheets = freeWorksheets('us');
    const reserved = new Set(sheets.map(sheet => sheet.slug));
    for (const { code } of countries) {
      for (const product of products) {
        if (!product.slug || reserved.has(product.slug) || /^\.{1,2}$/.test(product.slug)) continue;
        urls.set(productPath(code, product), product.updatedAt);
      }
      if (group === 'worksheets') {
        for (const sheet of sheets) urls.set(productPath(code, sheet), undefined);
      }
    }
  }
  return documentResponse('urlset', Array.from(urls, ([path, updated]) =>
    '<url><loc>' + xml(siteOrigin + path) + '</loc>' +
    (updated ? '<lastmod>' + updated.toISOString() + '</lastmod>' : '') + '</url>'));
}
