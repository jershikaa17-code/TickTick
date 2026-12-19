import { NextResponse } from 'next/server';
import { withErrorHandling, ok } from '@/lib/api/response';
import { UnauthorizedError, TooManyRequestsError } from '@/lib/api/errors';
import { loginSchema } from '@/lib/validation/auth';
import { verifyPassword } from '@/lib/auth/password';
import { issueSession } from '@/lib/auth/issueSession';
import { findUserByEmail, toPublicUser } from '@/lib/repositories/userRepository';
import { consumeRateLimit, clientIpFrom } from '@/lib/rateLimit';

const LOGIN_LIMIT = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

export const POST = withErrorHandling(async (req) => {
  const body = loginSchema.parse(await req.json());

  const rateLimitKey = `login:${clientIpFrom(req)}:${body.email}`;
  const { allowed } = consumeRateLimit(rateLimitKey, LOGIN_LIMIT, LOGIN_WINDOW_MS);
  if (!allowed) {
    throw new TooManyRequestsError('Too many login attempts. Please try again later.');
  }

  const user = await findUserByEmail(body.email);
  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const passwordValid = await verifyPassword(body.password, user.password_hash);
  if (!passwordValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const res = ok({ user: toPublicUser(user) }) as NextResponse;
  await issueSession(res, user);
  return res;
});
