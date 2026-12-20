import { query } from '@/lib/db';

export interface PomodoroSession {
  id: string;
  user_id: string;
  task_id: string | null;
  started_at: Date;
  ended_at: Date | null;
  duration_seconds: number | null;
  created_at: Date;
}

export async function startSession(
  userId: string,
  taskId: string | undefined,
  startedAt: Date,
): Promise<PomodoroSession> {
  const result = await query<PomodoroSession>(
    `INSERT INTO pomodoro_sessions (user_id, task_id, started_at) VALUES ($1, $2, $3) RETURNING *`,
    [userId, taskId ?? null, startedAt.toISOString()],
  );
  return result.rows[0];
}

export async function findSessionById(
  userId: string,
  sessionId: string,
): Promise<PomodoroSession | null> {
  const result = await query<PomodoroSession>(
    'SELECT * FROM pomodoro_sessions WHERE id = $1 AND user_id = $2',
    [sessionId, userId],
  );
  return result.rows[0] ?? null;
}

export async function completeSession(
  userId: string,
  sessionId: string,
  endedAt: Date,
): Promise<PomodoroSession | null> {
  const result = await query<PomodoroSession>(
    `UPDATE pomodoro_sessions
     SET ended_at = $1, duration_seconds = GREATEST(0, EXTRACT(EPOCH FROM ($1::timestamptz - started_at))::int)
     WHERE id = $2 AND user_id = $3 AND ended_at IS NULL
     RETURNING *`,
    [endedAt.toISOString(), sessionId, userId],
  );
  return result.rows[0] ?? null;
}

export async function listSessionsForDay(userId: string, day: Date): Promise<PomodoroSession[]> {
  const start = new Date(day);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const result = await query<PomodoroSession>(
    `SELECT * FROM pomodoro_sessions
     WHERE user_id = $1 AND started_at >= $2 AND started_at < $3 AND ended_at IS NOT NULL
     ORDER BY started_at DESC`,
    [userId, start.toISOString(), end.toISOString()],
  );
  return result.rows;
}

export async function getFocusStats(
  userId: string,
): Promise<{ todayCount: number; todaySeconds: number; totalCount: number; totalSeconds: number }> {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const result = await query<{
    today_count: string;
    today_seconds: string | null;
    total_count: string;
    total_seconds: string | null;
  }>(
    `SELECT
       COUNT(*) FILTER (WHERE started_at >= $2) AS today_count,
       SUM(duration_seconds) FILTER (WHERE started_at >= $2) AS today_seconds,
       COUNT(*) AS total_count,
       SUM(duration_seconds) AS total_seconds
     FROM pomodoro_sessions
     WHERE user_id = $1 AND ended_at IS NOT NULL`,
    [userId, todayStart.toISOString()],
  );

  const row = result.rows[0];
  return {
    todayCount: Number(row.today_count),
    todaySeconds: Number(row.today_seconds ?? 0),
    totalCount: Number(row.total_count),
    totalSeconds: Number(row.total_seconds ?? 0),
  };
}
