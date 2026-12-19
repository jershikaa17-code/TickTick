import { withErrorHandling, ok, noContent } from '@/lib/api/response';
import { NotFoundError, ValidationError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { updateTaskSchema } from '@/lib/validation/task';
import { findTaskById, updateTask, deleteTask } from '@/lib/repositories/taskRepository';
import { findListById } from '@/lib/repositories/listRepository';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export const GET = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;

  const task = await findTaskById(user.id, id);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  return ok({ task });
});

export const PATCH = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;
  const body = updateTaskSchema.parse(await req.json());

  if (body.listId) {
    const list = await findListById(user.id, body.listId);
    if (!list) {
      throw new ValidationError('Target list not found');
    }
  }

  const task = await updateTask(user.id, id, body);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  return ok({ task });
});

export const DELETE = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;

  const deleted = await deleteTask(user.id, id);
  if (!deleted) {
    throw new NotFoundError('Task not found');
  }

  return noContent();
});
