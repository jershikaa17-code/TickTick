import { withErrorHandling, ok } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { createSubtaskSchema } from '@/lib/validation/subtask';
import { findTaskById } from '@/lib/repositories/taskRepository';
import { createSubtask, listSubtasksForTask } from '@/lib/repositories/subtaskRepository';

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

  const subtasks = await listSubtasksForTask(id);
  return ok({ subtasks });
});

export const POST = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;
  const body = createSubtaskSchema.parse(await req.json());

  const task = await findTaskById(user.id, id);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const subtask = await createSubtask(id, body.title);
  return ok({ subtask }, 201);
});
