import { query } from '@/lib/db';
import type { CreateHabitInput, UpdateHabitInput } from '@/lib/validation/habit';

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  icon: string;
  color: string | null;
  frequency: 'daily' | 'weekly';
  goal_per_period: number;
  section: string;
  archived: boolean;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export interface HabitCheckin {
  id: string;
  habit_id: string;
  checkin_date: string;
  created_at: Date;
}

export async function createHabit(userId: string, input: CreateHabitInput): Promise<Habit> {
  const result = await query<Habit>(
    `INSERT INTO habits (user_id, name, icon, color, frequency, goal_per_period, section)
     VALUES ($1, $2, COALESCE($3, '😊'), $4, COALESCE($5, 'daily')::habit_frequency, COALESCE($6, 1), COALESCE($7, 'Others'))
     RETURNING *`,
    [
      userId,
      input.name,
      input.icon ?? null,
      input.color ?? null,
      input.frequency ?? null,
      input.goalPerPeriod ?? null,
      input.section ?? null,
    ],
  );
  return result.rows[0];
}

export async function listHabitsForUser(userId: string, includeArchived = false): Promise<Habit[]> {
  const result = await query<Habit>(
    `SELECT * FROM habits WHERE user_id = $1 ${includeArchived ? '' : 'AND archived = false'} ORDER BY sort_order, created_at`,
    [userId],
  );
  return result.rows;
}

export async function findHabitById(userId: string, habitId: string): Promise<Habit | null> {
  const result = await query<Habit>('SELECT * FROM habits WHERE id = $1 AND user_id = $2', [
    habitId,
    userId,
  ]);
  return result.rows[0] ?? null;
}

export async function updateHabit(
  userId: string,
  habitId: string,
  input: UpdateHabitInput,
): Promise<Habit | null> {
  const sets: string[] = [];
  const params: unknown[] = [];

  function set(column: string, value: unknown, cast?: string) {
    params.push(value);
    sets.push(`${column} = $${params.length}${cast ? `::${cast}` : ''}`);
  }

  if (input.name !== undefined) set('name', input.name);
  if (input.icon !== undefined) set('icon', input.icon);
  if (input.color !== undefined) set('color', input.color);
  if (input.frequency !== undefined) set('frequency', input.frequency, 'habit_frequency');
  if (input.goalPerPeriod !== undefined) set('goal_per_period', input.goalPerPeriod);
  if (input.section !== undefined) set('section', input.section);
  if (input.archived !== undefined) set('archived', input.archived);
  if (input.sortOrder !== undefined) set('sort_order', input.sortOrder);

  if (sets.length === 0) {
    return findHabitById(userId, habitId);
  }

  params.push(habitId, userId);
  const result = await query<Habit>(
    `UPDATE habits SET ${sets.join(', ')}
     WHERE id = $${params.length - 1} AND user_id = $${params.length}
     RETURNING *`,
    params,
  );
  return result.rows[0] ?? null;
}

export async function deleteHabit(userId: string, habitId: string): Promise<boolean> {
  const result = await query('DELETE FROM habits WHERE id = $1 AND user_id = $2', [
    habitId,
    userId,
  ]);
  return (result.rowCount ?? 0) > 0;
}

export async function listCheckinsForHabit(habitId: string): Promise<HabitCheckin[]> {
  const result = await query<HabitCheckin>(
    'SELECT * FROM habit_checkins WHERE habit_id = $1 ORDER BY checkin_date',
    [habitId],
  );
  return result.rows;
}

export async function listCheckinsForUser(
  userId: string,
  start: string,
  end: string,
): Promise<(HabitCheckin & { habit_id: string })[]> {
  const result = await query<HabitCheckin>(
    `SELECT hc.* FROM habit_checkins hc
     JOIN habits h ON h.id = hc.habit_id
     WHERE h.user_id = $1 AND hc.checkin_date >= $2 AND hc.checkin_date <= $3`,
    [userId, start, end],
  );
  return result.rows;
}

export async function addCheckin(habitId: string, date: string): Promise<HabitCheckin> {
  const result = await query<HabitCheckin>(
    `INSERT INTO habit_checkins (habit_id, checkin_date)
     VALUES ($1, $2)
     ON CONFLICT (habit_id, checkin_date) DO UPDATE SET checkin_date = EXCLUDED.checkin_date
     RETURNING *`,
    [habitId, date],
  );
  return result.rows[0];
}

export async function removeCheckin(habitId: string, date: string): Promise<boolean> {
  const result = await query(
    'DELETE FROM habit_checkins WHERE habit_id = $1 AND checkin_date = $2',
    [habitId, date],
  );
  return (result.rowCount ?? 0) > 0;
}
