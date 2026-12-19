import { NextResponse } from 'next/server';
import { signAccessToken } from './jwt';
import { generateOpaqueToken, hashOpaqueToken, addDays } from './tokens';
import { setAccessTokenCookie, setRefreshTokenCookie } from './session';
import { storeRefreshToken } from '@/lib/repositories/refreshTokenRepository';
import type { User } from '@/lib/repositories/userRepository';

const REFRESH_TOKEN_TTL_DAYS = 30;

export async function issueSession(res: NextResponse, user: User): Promise<void> {
  const accessToken = await signAccessToken({ sub: user.id, email: user.email });
  setAccessTokenCookie(res, accessToken);

  const refreshToken = generateOpaqueToken();
  const expiresAt = addDays(new Date(), REFRESH_TOKEN_TTL_DAYS);

  await storeRefreshToken({
    userId: user.id,
    tokenHash: hashOpaqueToken(refreshToken),
    expiresAt,
  });

  setRefreshTokenCookie(res, refreshToken, REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60);
}
