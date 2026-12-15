import { NextRequest, NextResponse } from 'next/server';

// Passes the requested path to the storefront layout so it can send visitors
// to the same page in their detected country's storefront.
export function middleware(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set('x-axarmala-path', request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ['/((?!api|_next|admin|account|login|register|checkout|downloads|.*\\..*).*)'] };
