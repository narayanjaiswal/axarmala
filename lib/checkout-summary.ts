import type { Format } from './formats';
import { isGalleryImage } from './product-gallery';

type Book = {
  name: string;
  coverUrl: string | null;
  ageMin: number;
  ageMax: number;
  pages: number;
};

const delivery = {
  E: 'E-Book · Printable PDF',
  D: 'Digital Book · Read online',
  B: 'E-Book + Digital Book · PDF & online access',
};

export function checkoutProduct(book: Book, format: Format, site: string) {
  const details = [delivery[format], 'Ages ' + book.ageMin + '–' + book.ageMax];
  if (book.pages > 0) details.push(book.pages + (book.pages === 1 ? ' page' : ' pages'));
  const cover = book.coverUrl;
  // Only expose public catalogue covers, never the downloadable file.
  return {
    name: book.name,
    description: details.join(' · '),
    ...(site.startsWith('https://') && isGalleryImage(cover)
      ? {images: [new URL(cover, site).href]} : {}),
  };
}

export function checkoutBrand(site: string) {
  return {
    display_name: 'Axarmala.com',
    background_color: '#F1F7FA',
    button_color: '#086977',
    font_family: 'roboto',
    border_style: 'rounded',
    ...(site.startsWith('https://') ? {
      logo: { type: 'url', url: new URL('/checkout-logo.png', site).href },
    } : {}),
  } as const;
}

// Only fall back for an explicit parameter rejection before a session was created.
export function brandingRejected(error: unknown) {
  if (!error || typeof error !== 'object') return false;
  const {type, param} = error as {type?: string; param?: string};
  return type === 'StripeInvalidRequestError' && typeof param === 'string'
    && /^branding_settings(?:$|\[|\.)/.test(param);
}
