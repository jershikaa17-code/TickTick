import { withErrorHandling, noContent } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { findHabitById, removeCheckin } from '@/lib/repositories/habitRepository';

interface RouteParams {
  params: Promise<{ id: string; date: string }>;
}

export const DELETE = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id, date } = await ctx!.params;

  const habit = await findHabitById(user.id, id);
  if (!habit) {
    throw new NotFoundError('Habit not found');
  }

  const removed = await removeCheckin(id, date);
  if (!removed) {
    throw new NotFoundError('Check-in not found');
  }

  return noContent();
});
