import { query } from '@/lib/db';

export interface TaskStatsOverview {
  todayCompleted: number;
  totalCompleted: number;
  totalTasks: number;
  totalLists: number;
}

export async function getTaskStatsOverview(userId: string): Promise<TaskStatsOverview> {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const result = await query<{
    today_completed: string;
    total_completed: string;
    total_tasks: string;
  }>(
    `SELECT
       COUNT(*) FILTER (WHERE status = 'completed' AND completed_at >= $2) AS today_completed,
       COUNT(*) FILTER (WHERE status = 'completed') AS total_completed,
       COUNT(*) AS total_tasks
     FROM tasks
     WHERE user_id = $1`,
    [userId, todayStart.toISOString()],
  );

  const listsResult = await query<{ count: string }>(
    'SELECT COUNT(*) FROM lists WHERE user_id = $1',
    [userId],
  );

  const row = result.rows[0];
  return {
    todayCompleted: Number(row.today_completed),
    totalCompleted: Number(row.total_completed),
    totalTasks: Number(row.total_tasks),
    totalLists: Number(listsResult.rows[0].count),
  };
}

export interface CompletionCurvePoint {
  date: string;
  completed: number;
}

/** Daily completed-task counts for the last `days` days, oldest first. */
export async function getCompletionCurve(userId: string, days: number): Promise<CompletionCurvePoint[]> {
  const result = await query<{ day: string; completed: string }>(
    `SELECT to_char(d.day, 'YYYY-MM-DD') AS day, COUNT(t.id) AS completed
     FROM generate_series(CURRENT_DATE - ($2::int - 1), CURRENT_DATE, interval '1 day') AS d(day)
     LEFT JOIN tasks t
       ON t.user_id = $1 AND t.status = 'completed' AND t.completed_at::date = d.day
     GROUP BY d.day
     ORDER BY d.day`,
    [userId, days],
  );

  return result.rows.map((row) => ({ date: row.day, completed: Number(row.completed) }));
}
