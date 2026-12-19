import { withErrorHandling, ok } from '@/lib/api/response';
import { UnauthorizedError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { changePasswordSchema } from '@/lib/validation/auth';
import { verifyPassword, hashPassword } from '@/lib/auth/password';
import { findUserById, updateUserPassword } from '@/lib/repositories/userRepository';
import { revokeAllRefreshTokensForUser } from '@/lib/repositories/refreshTokenRepository';

export const POST = withErrorHandling(async (req) => {
  const currentUser = await requireAuth(req);
  const body = changePasswordSchema.parse(await req.json());

  const user = await findUserById(currentUser.id);
  if (!user) {
    throw new UnauthorizedError('User no longer exists');
  }

  const valid = await verifyPassword(body.currentPassword, user.password_hash);
  if (!valid) {
    throw new UnauthorizedError('Current password is incorrect');
  }

  const newHash = await hashPassword(body.newPassword);
  await updateUserPassword(user.id, newHash);
  await revokeAllRefreshTokensForUser(user.id);

  return ok({ message: 'Password changed. Please log in again on other devices.' });
});
