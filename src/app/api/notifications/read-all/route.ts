import { withErrorHandling, noContent } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import { markAllNotificationsRead } from '@/lib/repositories/notificationRepository';

export const POST = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  await markAllNotificationsRead(user.id);
  return noContent();
});
