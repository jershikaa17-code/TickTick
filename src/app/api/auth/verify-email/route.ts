import { withErrorHandling, ok } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import { sendVerificationEmail } from '@/lib/auth/verification';

export const POST = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  await sendVerificationEmail(user);
  return ok({ message: 'Verification email sent.' });
});
