import { NextRequest, NextResponse } from 'next/server';
import { resolveStoreCountry } from '@/lib/store-country';

// Visitors cannot choose a country: any old selector link goes to the detected storefront.
export async function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL('/' + (await resolveStoreCountry()), req.url));
  res.cookies.delete('axarmala_country');
  return res;
}
