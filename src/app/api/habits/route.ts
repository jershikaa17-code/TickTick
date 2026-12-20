import { withErrorHandling, ok } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import { createHabitSchema } from '@/lib/validation/habit';
import { createHabit, listHabitsForUser } from '@/lib/repositories/habitRepository';

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const habits = await listHabitsForUser(user.id);
  return ok({ habits });
});

export const POST = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const body = createHabitSchema.parse(await req.json());
  const habit = await createHabit(user.id, body);
  return ok({ habit }, 201);
});
