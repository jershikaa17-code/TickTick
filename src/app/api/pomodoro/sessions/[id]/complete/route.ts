import { withErrorHandling, ok } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { completePomodoroSchema } from '@/lib/validation/pomodoro';
import { completeSession } from '@/lib/repositories/pomodoroRepository';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export const POST = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;
  const body = completePomodoroSchema.parse(await req.json());

  const session = await completeSession(
    user.id,
    id,
    body.endedAt ? new Date(body.endedAt) : new Date(),
  );
  if (!session) {
    throw new NotFoundError('Session not found or already completed');
  }

  return ok({ session });
});
