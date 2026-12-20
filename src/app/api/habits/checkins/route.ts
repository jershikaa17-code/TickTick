import { withErrorHandling, ok } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import { habitCheckinsQuerySchema } from '@/lib/validation/habitCheckinsQuery';
import { listCheckinsForUser } from '@/lib/repositories/habitRepository';

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const url = new URL(req.url);
  const query = habitCheckinsQuerySchema.parse(Object.fromEntries(url.searchParams));

  const checkins = await listCheckinsForUser(user.id, query.start, query.end);
  return ok({ checkins });
});
