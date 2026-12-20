import { withErrorHandling, ok } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { checkinSchema } from '@/lib/validation/habit';
import { findHabitById, addCheckin } from '@/lib/repositories/habitRepository';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export const POST = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;
  const body = checkinSchema.parse(await req.json());

  const habit = await findHabitById(user.id, id);
  if (!habit) {
    throw new NotFoundError('Habit not found');
  }

  const checkin = await addCheckin(id, body.date);
  return ok({ checkin }, 201);
});
