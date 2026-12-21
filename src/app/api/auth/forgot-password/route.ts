import { withErrorHandling, ok } from '@/lib/api/response';
import { TooManyRequestsError } from '@/lib/api/errors';
import { forgotPasswordSchema } from '@/lib/validation/auth';
import { findUserByEmail } from '@/lib/repositories/userRepository';
import { storePasswordResetToken } from '@/lib/repositories/tokenRepository';
import { generateOpaqueToken, hashOpaqueToken, addMinutes } from '@/lib/auth/tokens';
import { sendEmail } from '@/lib/email';
import { env } from '@/lib/env';
import { consumeRateLimit, clientIpFrom } from '@/lib/rateLimit';

const RESET_TOKEN_TTL_MINUTES = 60;
const FORGOT_PASSWORD_LIMIT = 5;
const FORGOT_PASSWORD_WINDOW_MS = 15 * 60 * 1000;

export const POST = withErrorHandling(async (req) => {
  const body = forgotPasswordSchema.parse(await req.json());

  const rateLimitKey = `forgot-password:${clientIpFrom(req)}:${body.email}`;
  const { allowed } = consumeRateLimit(rateLimitKey, FORGOT_PASSWORD_LIMIT, FORGOT_PASSWORD_WINDOW_MS);
  if (!allowed) {
    throw new TooManyRequestsError('Too many requests. Please try again later.');
  }

  const user = await findUserByEmail(body.email);

  // Always respond the same way whether or not the account exists, so this
  // endpoint cannot be used to enumerate registered emails.
  if (user) {
    const token = generateOpaqueToken();
    await storePasswordResetToken({
      userId: user.id,
      tokenHash: hashOpaqueToken(token),
      expiresAt: addMinutes(new Date(), RESET_TOKEN_TTL_MINUTES),
    });

    const resetUrl = `${env.APP_URL}/reset-password?token=${token}`;
    await sendEmail({
      to: user.email,
      subject: 'Reset your password',
      html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. This link expires in 1 hour.</p>`,
    });
  }

  return ok({ message: 'If that email is registered, a reset link has been sent.' });
});
