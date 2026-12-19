import { withErrorHandling, ok } from '@/lib/api/response';
import { ValidationError } from '@/lib/api/errors';
import { resetPasswordSchema } from '@/lib/validation/auth';
import { hashOpaqueToken } from '@/lib/auth/tokens';
import { hashPassword } from '@/lib/auth/password';
import {
  findValidPasswordResetToken,
  markPasswordResetTokenUsed,
} from '@/lib/repositories/tokenRepository';
import { updateUserPassword } from '@/lib/repositories/userRepository';
import { revokeAllRefreshTokensForUser } from '@/lib/repositories/refreshTokenRepository';

export const POST = withErrorHandling(async (req) => {
  const body = resetPasswordSchema.parse(await req.json());

  const tokenHash = hashOpaqueToken(body.token);
  const tokenRow = await findValidPasswordResetToken(tokenHash);
  if (!tokenRow) {
    throw new ValidationError('This reset link is invalid or has expired');
  }

  const passwordHash = await hashPassword(body.password);
  await updateUserPassword(tokenRow.user_id, passwordHash);
  await markPasswordResetTokenUsed(tokenHash);

  // A password reset invalidates every existing session.
  await revokeAllRefreshTokensForUser(tokenRow.user_id);

  return ok({ message: 'Password has been reset. Please log in again.' });
});
