import { withErrorHandling, ok } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import { updateProfileSchema } from '@/lib/validation/auth';
import { updateUserProfile, toPublicUser } from '@/lib/repositories/userRepository';

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  return ok({ user });
});

export const PATCH = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const body = updateProfileSchema.parse(await req.json());

  const updated = await updateUserProfile(user.id, body);
  return ok({ user: updated ? toPublicUser(updated) : user });
});
