import { NextResponse } from 'next/server';
import { env } from '@/lib/env';

export const ACCESS_TOKEN_COOKIE = 'access_token';
export const REFRESH_TOKEN_COOKIE = 'refresh_token';

const isProduction = env.NODE_ENV === 'production';

export function setAccessTokenCookie(res: NextResponse, token: string) {
  res.cookies.set(ACCESS_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
    maxAge: 15 * 60,
  });
}

export function setRefreshTokenCookie(res: NextResponse, token: string, maxAgeSeconds: number) {
  res.cookies.set(REFRESH_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    // Must be '/' (not just '/api/auth'): the edge proxy reads this cookie on
    // every /app/* request to decide whether to redirect to /login, and a
    // narrower path would make the browser withhold it there, forcing a
    // login redirect every time the 15-minute access token expires even
    // though the refresh token is still good for 30 days.
    path: '/',
    maxAge: maxAgeSeconds,
  });
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set(ACCESS_TOKEN_COOKIE, '', { path: '/', maxAge: 0 });
  res.cookies.set(REFRESH_TOKEN_COOKIE, '', { path: '/', maxAge: 0 });
}
