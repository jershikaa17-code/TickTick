import { withErrorHandling, ok } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import { calendarRangeQuerySchema } from '@/lib/validation/task';
import { findTasksInRange } from '@/lib/repositories/taskRepository';

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);

  const url = new URL(req.url);
  const query = calendarRangeQuerySchema.parse(Object.fromEntries(url.searchParams));

  const tasks = await findTasksInRange(user.id, new Date(query.start), new Date(query.end));
  return ok({ tasks });
});
