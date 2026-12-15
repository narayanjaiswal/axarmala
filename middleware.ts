import { NextRequest, NextResponse } from 'next/server';
export function middleware(request:NextRequest){
 const url=request.nextUrl;if(url.pathname!=='/')return NextResponse.next();
 const selected=request.cookies.get('axarmala_country')?.value?.toLowerCase();
 const detected=request.headers.get('x-vercel-ip-country')?.toLowerCase()||request.headers.get('cf-ipcountry')?.toLowerCase();
 // Middleware redirects only to seeded countries; country selection is dynamically
 // validated against the database in the storefront layouts and admin UI.
 const known=['au','in','us','gb','ca','nz','sg'];
 const country=known.includes(selected||'')?selected:known.includes(detected||'')?detected:'au';
 return NextResponse.redirect(new URL('/'+country,request.url));
}
export const config={matcher:['/']};
