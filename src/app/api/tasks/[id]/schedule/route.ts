import { withErrorHandling, ok } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { rescheduleTaskSchema } from '@/lib/validation/task';
import { rescheduleTask } from '@/lib/repositories/taskRepository';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export const PATCH = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;
  const body = rescheduleTaskSchema.parse(await req.json());

  const task = await rescheduleTask(user.id, id, body);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  return ok({ task });
});
