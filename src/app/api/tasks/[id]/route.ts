import { withErrorHandling, ok, noContent } from '@/lib/api/response';
import { NotFoundError, ValidationError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { updateTaskSchema } from '@/lib/validation/task';
import {
  findTaskById,
  updateTask,
  deleteTask,
  createNextRecurrence,
} from '@/lib/repositories/taskRepository';
import { findListById } from '@/lib/repositories/listRepository';
import { parseRecurrenceRule, computeNextDueDate } from '@/lib/recurrence';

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

  const previousTask = await findTaskById(user.id, id);
  if (!previousTask) {
    throw new NotFoundError('Task not found');
  }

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

  // Completing a recurring task spawns its next occurrence.
  const justCompleted = body.status === 'completed' && previousTask.status !== 'completed';
  if (justCompleted && previousTask.recurrence_rule) {
    const rule = parseRecurrenceRule(previousTask.recurrence_rule);
    const nextDueDate = computeNextDueDate(previousTask.due_date, rule);
    const nextOccurrence = await createNextRecurrence(previousTask, nextDueDate);
    return ok({ task, nextOccurrence });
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
