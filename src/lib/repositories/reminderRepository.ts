import { query } from '@/lib/db';

export interface Reminder {
  id: string;
  task_id: string;
  remind_at: Date;
  delivered_at: Date | null;
  created_at: Date;
}

export interface DueReminder extends Reminder {
  task_title: string;
  user_id: string;
  user_email: string;
}

export async function createReminder(taskId: string, remindAt: Date): Promise<Reminder> {
  const result = await query<Reminder>(
    `INSERT INTO reminders (task_id, remind_at) VALUES ($1, $2) RETURNING *`,
    [taskId, remindAt.toISOString()],
  );
  return result.rows[0];
}

export async function listRemindersForTask(taskId: string): Promise<Reminder[]> {
  const result = await query<Reminder>(
    'SELECT * FROM reminders WHERE task_id = $1 ORDER BY remind_at',
    [taskId],
  );
  return result.rows;
}

export async function deleteReminder(taskId: string, reminderId: string): Promise<boolean> {
  const result = await query('DELETE FROM reminders WHERE id = $1 AND task_id = $2', [
    reminderId,
    taskId,
  ]);
  return (result.rowCount ?? 0) > 0;
}

/**
 * Finds due, undelivered reminders. Rows are NOT marked delivered here —
 * the caller marks each one individually after a successful send, so a
 * failed send leaves it pending for the next tick instead of being
 * silently lost. This assumes a single worker process; a multi-instance
 * deployment would need row-level claiming (e.g. FOR UPDATE SKIP LOCKED
 * held for the duration of processing) to avoid double-sending.
 */
export async function findDueReminders(now: Date, limit = 100): Promise<DueReminder[]> {
  const result = await query<DueReminder>(
    `SELECT r.*, t.title AS task_title, t.user_id AS user_id, u.email AS user_email
     FROM reminders r
     JOIN tasks t ON t.id = r.task_id
     JOIN users u ON u.id = t.user_id
     WHERE r.remind_at <= $1 AND r.delivered_at IS NULL
     ORDER BY r.remind_at
     LIMIT $2`,
    [now.toISOString(), limit],
  );
  return result.rows;
}

export async function markReminderDelivered(reminderId: string): Promise<void> {
  await query('UPDATE reminders SET delivered_at = now() WHERE id = $1', [reminderId]);
}
