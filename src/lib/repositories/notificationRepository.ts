import { query } from '@/lib/db';

export interface Notification {
  id: string;
  user_id: string;
  task_id: string | null;
  type: string;
  title: string;
  body: string | null;
  read_at: Date | null;
  created_at: Date;
}

export interface NotificationWithTask extends Notification {
  list_id: string | null;
}

export async function createNotification(input: {
  userId: string;
  taskId?: string | null;
  type: string;
  title: string;
  body?: string | null;
}): Promise<Notification> {
  const result = await query<Notification>(
    `INSERT INTO notifications (user_id, task_id, type, title, body)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [input.userId, input.taskId ?? null, input.type, input.title, input.body ?? null],
  );
  return result.rows[0];
}

export async function listNotificationsForUser(
  userId: string,
  limit = 30,
): Promise<NotificationWithTask[]> {
  const result = await query<NotificationWithTask>(
    `SELECT n.*, t.list_id AS list_id
     FROM notifications n
     LEFT JOIN tasks t ON t.id = n.task_id
     WHERE n.user_id = $1
     ORDER BY n.created_at DESC
     LIMIT $2`,
    [userId, limit],
  );
  return result.rows;
}

export async function countUnreadNotifications(userId: string): Promise<number> {
  const result = await query<{ count: string }>(
    'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND read_at IS NULL',
    [userId],
  );
  return Number(result.rows[0]?.count ?? 0);
}

/** Idempotent: returns true as long as the notification exists for this user, whether or not it was already read. */
export async function markNotificationRead(userId: string, id: string): Promise<boolean> {
  const result = await query(
    'UPDATE notifications SET read_at = COALESCE(read_at, now()) WHERE id = $1 AND user_id = $2',
    [id, userId],
  );
  return (result.rowCount ?? 0) > 0;
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  await query('UPDATE notifications SET read_at = now() WHERE user_id = $1 AND read_at IS NULL', [
    userId,
  ]);
}
