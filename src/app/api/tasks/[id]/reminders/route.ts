import { withErrorHandling, ok } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { createReminderSchema } from '@/lib/validation/reminder';
import { findTaskById } from '@/lib/repositories/taskRepository';
import { createReminder, listRemindersForTask } from '@/lib/repositories/reminderRepository';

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

  const reminders = await listRemindersForTask(id);
  return ok({ reminders });
});

export const POST = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;
  const body = createReminderSchema.parse(await req.json());

  const task = await findTaskById(user.id, id);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const reminder = await createReminder(id, new Date(body.remindAt));
  return ok({ reminder }, 201);
});
