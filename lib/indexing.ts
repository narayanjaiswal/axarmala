const privatePage = /^\/(?:admin|account|login|register|activate|forgot-password|reset-password|checkout|downloads|cart|[a-z]{2}\/cart)(?:\/|$)/i;
const collectionKinds = new Set(['BOOKS', 'BUNDLE', 'FREE']);

export function robotsHeader(path: string, query: URLSearchParams) {
  if (privatePage.test(path) || query.has('preview')) return 'noindex, nofollow';
  if (/^\/[a-z]{2}(?:\/(?:shop|activity-books|free-worksheets|bundled-books|learning-materials))?\/?$/i.test(path)) {
    const kinds = query.getAll('kind');
    if (['q', 'subject', 'language', 'page', 'sort'].some(key => query.has(key)) ||
        kinds.length > 1 || (kinds.length === 1 && !collectionKinds.has(kinds[0]))) {
      return 'noindex, follow';
    }
  }
  return undefined;
}
