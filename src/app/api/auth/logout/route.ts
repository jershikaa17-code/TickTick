import { NextResponse } from 'next/server';
import { withErrorHandling, noContent } from '@/lib/api/response';
import { clearAuthCookies, REFRESH_TOKEN_COOKIE } from '@/lib/auth/session';
import { hashOpaqueToken } from '@/lib/auth/tokens';
import { revokeRefreshToken } from '@/lib/repositories/refreshTokenRepository';

export const POST = withErrorHandling(async (req) => {
  const refreshToken = req.headers
    .get('cookie')
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${REFRESH_TOKEN_COOKIE}=`))
    ?.split('=')[1];

  if (refreshToken) {
    await revokeRefreshToken(hashOpaqueToken(decodeURIComponent(refreshToken)));
  }

  const res = noContent() as NextResponse;
  clearAuthCookies(res);
  return res;
});
