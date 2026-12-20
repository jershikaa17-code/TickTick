import { withErrorHandling, noContent } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { findTaskById } from '@/lib/repositories/taskRepository';
import { deleteReminder } from '@/lib/repositories/reminderRepository';

interface RouteParams {
  params: Promise<{ id: string; reminderId: string }>;
}

export const DELETE = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id, reminderId } = await ctx!.params;

  const task = await findTaskById(user.id, id);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const deleted = await deleteReminder(id, reminderId);
  if (!deleted) {
    throw new NotFoundError('Reminder not found');
  }

  return noContent();
});
