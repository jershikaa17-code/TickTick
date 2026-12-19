import { verifyAccessToken } from './jwt';
import { ACCESS_TOKEN_COOKIE } from './session';
import { UnauthorizedError } from '@/lib/api/errors';
import { findUserById, toPublicUser, type PublicUser } from '@/lib/repositories/userRepository';

function readCookie(req: Request, name: string): string | undefined {
  const header = req.headers.get('cookie');
  if (!header) return undefined;

  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return undefined;
}

/**
 * Verifies the access token cookie and loads the current user. Intended to
 * be called at the top of any protected Next.js route handler (these run in
 * the Node runtime, so this can safely use the `pg` connection pool, unlike
 * the lightweight presence-only check in middleware.ts).
 */
export async function requireAuth(req: Request): Promise<PublicUser> {
  const token = readCookie(req, ACCESS_TOKEN_COOKIE);
  if (!token) {
    throw new UnauthorizedError('No access token provided');
  }

  let userId: string;
  try {
    const payload = await verifyAccessToken(token);
    userId = payload.sub;
  } catch {
    throw new UnauthorizedError('Invalid or expired access token');
  }

  const user = await findUserById(userId);
  if (!user) {
    throw new UnauthorizedError('User no longer exists');
  }

  return toPublicUser(user);
}
