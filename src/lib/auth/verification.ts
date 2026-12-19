import { storeEmailVerificationToken } from '@/lib/repositories/tokenRepository';
import { generateOpaqueToken, hashOpaqueToken, addMinutes } from './tokens';
import { sendEmail } from '@/lib/email';
import { env } from '@/lib/env';
import type { User } from '@/lib/repositories/userRepository';

const VERIFY_TOKEN_TTL_MINUTES = 60 * 24;

export async function sendVerificationEmail(user: Pick<User, 'id' | 'email'>): Promise<void> {
  const token = generateOpaqueToken();
  await storeEmailVerificationToken({
    userId: user.id,
    tokenHash: hashOpaqueToken(token),
    expiresAt: addMinutes(new Date(), VERIFY_TOKEN_TTL_MINUTES),
  });

  const verifyUrl = `${env.APP_URL}/verify-email?token=${token}`;
  await sendEmail({
    to: user.email,
    subject: 'Verify your email',
    html: `<p>Click <a href="${verifyUrl}">here</a> to verify your email. This link expires in 24 hours.</p>`,
  });
}
