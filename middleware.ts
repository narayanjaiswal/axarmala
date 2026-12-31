import { robotsHeader } from './lib/indexing';
import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const directive = robotsHeader(request.nextUrl.pathname, request.nextUrl.searchParams);
  if (directive) response.headers.set('X-Robots-Tag', directive);
  return response;
}

export const config = { matcher: ['/((?!api/|_next/|.*\\..*).*)', '/downloads/:path*', '/account/:path*', '/admin/:path*'] };
