import { withErrorHandling, ok, noContent } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { updateSubtaskSchema } from '@/lib/validation/subtask';
import { findTaskById } from '@/lib/repositories/taskRepository';
import { updateSubtask, deleteSubtask } from '@/lib/repositories/subtaskRepository';

interface RouteParams {
  params: Promise<{ id: string; subtaskId: string }>;
}

export const PATCH = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id, subtaskId } = await ctx!.params;
  const body = updateSubtaskSchema.parse(await req.json());

  const task = await findTaskById(user.id, id);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const subtask = await updateSubtask(id, subtaskId, body);
  if (!subtask) {
    throw new NotFoundError('Subtask not found');
  }

  return ok({ subtask });
});

export const DELETE = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id, subtaskId } = await ctx!.params;

  const task = await findTaskById(user.id, id);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const deleted = await deleteSubtask(id, subtaskId);
  if (!deleted) {
    throw new NotFoundError('Subtask not found');
  }

  return noContent();
});
