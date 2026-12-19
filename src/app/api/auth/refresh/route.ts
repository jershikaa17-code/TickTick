import { NextResponse } from 'next/server';
import { withErrorHandling, ok } from '@/lib/api/response';
import { UnauthorizedError } from '@/lib/api/errors';
import { REFRESH_TOKEN_COOKIE } from '@/lib/auth/session';
import { hashOpaqueToken } from '@/lib/auth/tokens';
import { issueSession } from '@/lib/auth/issueSession';
import {
  findActiveRefreshToken,
  revokeRefreshToken,
} from '@/lib/repositories/refreshTokenRepository';
import { findUserById, toPublicUser } from '@/lib/repositories/userRepository';

function readRefreshTokenCookie(req: Request): string | undefined {
  const header = req.headers.get('cookie');
  if (!header) return undefined;

  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === REFRESH_TOKEN_COOKIE) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}

export const POST = withErrorHandling(async (req) => {
  const refreshToken = readRefreshTokenCookie(req);
  if (!refreshToken) {
    throw new UnauthorizedError('No refresh token provided');
  }

  const tokenHash = hashOpaqueToken(refreshToken);
  const tokenRow = await findActiveRefreshToken(tokenHash);
  if (!tokenRow) {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  // Rotate: the presented token is single-use.
  await revokeRefreshToken(tokenHash);

  const user = await findUserById(tokenRow.user_id);
  if (!user) {
    throw new UnauthorizedError('User no longer exists');
  }

  const res = ok({ user: toPublicUser(user) }) as NextResponse;
  await issueSession(res, user);
  return res;
});
