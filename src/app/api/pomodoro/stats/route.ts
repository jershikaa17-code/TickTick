import { withErrorHandling, ok } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import { getFocusStats } from '@/lib/repositories/pomodoroRepository';

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const stats = await getFocusStats(user.id);
  return ok({ stats });
});
