export function productSection(kind:string) {
  if (kind === 'WORKSHEET') return 'worksheets';
  if (kind === 'BUNDLE') return 'bundled-books';
  return 'ebooks';
}

export function productPath(country:string, product:{kind:string;slug:string}) {
  return '/' + country + '/' + productSection(product.kind) + '/' + encodeURIComponent(product.slug);
}
