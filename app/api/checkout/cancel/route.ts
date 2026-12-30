import { NextRequest, NextResponse, after } from 'next/server';
import { cancelCheckout, validReturn } from '@/lib/checkout-cancellation';

export const runtime = 'nodejs';
export function HEAD() { return new NextResponse(null, {status: 405}); }

export function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const id = params.get('id') || '';
  const path = params.get('path') || '';
  const proof = params.get('proof') || '';
  if (!validReturn(id, path, proof)) return new NextResponse('Invalid checkout return', {status: 400});
  if (req.headers.get('purpose') !== 'prefetch' && !req.headers.get('sec-purpose')?.includes('prefetch')) {
    after(async () => {
      try { await cancelCheckout(id); }
      catch { console.error('Checkout cancellation processing failed', id); }
    });
  }
  const response = NextResponse.redirect(new URL(path, req.url), 303);
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('Referrer-Policy', 'no-referrer');
  return response;
}
