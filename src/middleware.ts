import { NextRequest, NextResponse } from 'next/server';
import { ACCESS_TOKEN_COOKIE } from '@/lib/auth/session';

/**
 * Edge-safe presence check only — redirects obviously-unauthenticated
 * visitors away from /app before any page code runs. This is NOT a
 * substitute for requireAuth(), which actually verifies the token and is
 * used inside every protected API route (the `pg` driver cannot run in the
 * Edge runtime, so real verification happens in Node route handlers).
 */
export function middleware(req: NextRequest) {
  const hasSession = req.cookies.has(ACCESS_TOKEN_COOKIE);

  if (!hasSession) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('from', req.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/app/:path*'],
};
