import { z } from 'zod';
import { withErrorHandling, ok } from '@/lib/api/response';
import { ValidationError } from '@/lib/api/errors';
import { hashOpaqueToken } from '@/lib/auth/tokens';
import {
  findValidEmailVerificationToken,
  markEmailVerificationTokenUsed,
} from '@/lib/repositories/tokenRepository';
import { markEmailVerified } from '@/lib/repositories/userRepository';

const confirmSchema = z.object({ token: z.string().min(1) });

export const POST = withErrorHandling(async (req) => {
  const body = confirmSchema.parse(await req.json());

  const tokenHash = hashOpaqueToken(body.token);
  const tokenRow = await findValidEmailVerificationToken(tokenHash);
  if (!tokenRow) {
    throw new ValidationError('This verification link is invalid or has expired');
  }

  await markEmailVerified(tokenRow.user_id);
  await markEmailVerificationTokenUsed(tokenHash);

  return ok({ message: 'Email verified.' });
});
