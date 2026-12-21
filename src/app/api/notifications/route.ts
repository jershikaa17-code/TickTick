import { withErrorHandling, ok } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import {
  listNotificationsForUser,
  countUnreadNotifications,
} from '@/lib/repositories/notificationRepository';

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const [notifications, unreadCount] = await Promise.all([
    listNotificationsForUser(user.id),
    countUnreadNotifications(user.id),
  ]);
  return ok({ notifications, unreadCount });
});
