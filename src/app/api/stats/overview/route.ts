import { withErrorHandling, ok } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import { getTaskStatsOverview } from '@/lib/repositories/statsRepository';
import { getFocusStats } from '@/lib/repositories/pomodoroRepository';

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const [tasks, focus] = await Promise.all([getTaskStatsOverview(user.id), getFocusStats(user.id)]);

  return ok({ tasks, focus });
});
