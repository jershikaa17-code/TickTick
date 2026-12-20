import { z } from 'zod';
import { withErrorHandling, ok } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import { getCompletionCurve } from '@/lib/repositories/statsRepository';

const querySchema = z.object({
  days: z.coerce.number().int().min(1).max(365).default(7),
});

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const url = new URL(req.url);
  const { days } = querySchema.parse(Object.fromEntries(url.searchParams));

  const curve = await getCompletionCurve(user.id, days);
  return ok({ curve });
});
