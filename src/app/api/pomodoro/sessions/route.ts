import { withErrorHandling, ok } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import { startPomodoroSchema } from '@/lib/validation/pomodoro';
import { startSession, listSessionsForDay } from '@/lib/repositories/pomodoroRepository';

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const url = new URL(req.url);
  const dayParam = url.searchParams.get('day');
  const day = dayParam ? new Date(dayParam) : new Date();

  const sessions = await listSessionsForDay(user.id, day);
  return ok({ sessions });
});

export const POST = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const body = startPomodoroSchema.parse(await req.json());

  const session = await startSession(
    user.id,
    body.taskId,
    body.startedAt ? new Date(body.startedAt) : new Date(),
  );
  return ok({ session }, 201);
});
