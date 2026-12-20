import { withErrorHandling, ok, noContent } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { updateHabitSchema } from '@/lib/validation/habit';
import {
  findHabitById,
  updateHabit,
  deleteHabit,
  listCheckinsForHabit,
} from '@/lib/repositories/habitRepository';
import { computeCurrentStreak, computeLongestStreak } from '@/lib/habitStreak';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export const GET = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;

  const habit = await findHabitById(user.id, id);
  if (!habit) {
    throw new NotFoundError('Habit not found');
  }

  const checkins = await listCheckinsForHabit(id);
  const dates = checkins.map((c) => c.checkin_date);

  return ok({
    habit,
    checkins,
    currentStreak: computeCurrentStreak(dates, new Date()),
    longestStreak: computeLongestStreak(dates),
  });
});

export const PATCH = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;
  const body = updateHabitSchema.parse(await req.json());

  const habit = await updateHabit(user.id, id, body);
  if (!habit) {
    throw new NotFoundError('Habit not found');
  }

  return ok({ habit });
});

export const DELETE = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;

  const deleted = await deleteHabit(user.id, id);
  if (!deleted) {
    throw new NotFoundError('Habit not found');
  }

  return noContent();
});
