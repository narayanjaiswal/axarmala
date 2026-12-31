import { robotsHeader } from './lib/indexing';
import { NextRequest, NextResponse } from 'next/server';

// Passes the requested path to the storefront layout so it can send visitors
// to the same page in their detected country's storefront.
export function middleware(request: NextRequest) {
  const headers = new Headers(request.headers);
  if (/^\/[a-z]{2}(?:\/|$)/.test(request.nextUrl.pathname)) {
    headers.set('x-axarmala-path', request.nextUrl.pathname + request.nextUrl.search);
  }
  const response = NextResponse.next({ request: { headers } });
  const directive = robotsHeader(request.nextUrl.pathname, request.nextUrl.searchParams);
  if (directive) response.headers.set('X-Robots-Tag', directive);
  return response;
}

export const config = { matcher: ['/((?!api/|_next/|.*\\..*).*)', '/downloads/:path*', '/account/:path*', '/admin/:path*'] };
