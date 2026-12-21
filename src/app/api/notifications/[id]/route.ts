import { withErrorHandling, noContent } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { markNotificationRead } from '@/lib/repositories/notificationRepository';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export const PATCH = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;

  const marked = await markNotificationRead(user.id, id);
  if (!marked) {
    throw new NotFoundError('Notification not found');
  }
  return noContent();
});
