import { query } from '@/lib/db';
import type {
  CreateTaskInput,
  ListTasksQuery,
  UpdateTaskInput,
  RescheduleTaskInput,
} from '@/lib/validation/task';
import { todayRange, tomorrowRange, upcomingRange } from '@/lib/dateRanges';

export interface Task {
  id: string;
  user_id: string;
  list_id: string;
  title: string;
  description: string | null;
  status: 'active' | 'completed';
  priority: 'none' | 'low' | 'medium' | 'high';
  due_date: Date | null;
  completed_at: Date | null;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
  recurrence_rule: string | null;
  recurrence_parent_id: string | null;
  scheduled_start: Date | null;
  scheduled_end: Date | null;
  is_all_day: boolean;
  subtask_count?: number;
  completed_subtask_count?: number;
}

const SUBTASK_COUNTS_JOIN = `
  LEFT JOIN LATERAL (
    SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE is_completed) AS completed
    FROM subtasks WHERE subtasks.task_id = t.id
  ) subtask_counts ON true
`;

const TASK_WITH_COUNTS_SELECT = `
  SELECT t.*,
    COALESCE(subtask_counts.total, 0)::int AS subtask_count,
    COALESCE(subtask_counts.completed, 0)::int AS completed_subtask_count
  FROM tasks t
  ${SUBTASK_COUNTS_JOIN}
`;

// Whitelisted so a user-controlled sortBy value can never be interpolated
// into raw SQL as anything other than one of these known-safe column names.
const SORT_COLUMNS: Record<ListTasksQuery['sortBy'], string> = {
  created_at: 'created_at',
  due_date: 'due_date',
  priority: 'priority',
  sort_order: 'sort_order',
  title: 'title',
};

export async function createTask(userId: string, input: CreateTaskInput): Promise<Task> {
  const result = await query<Task>(
    `INSERT INTO tasks (user_id, list_id, title, description, priority, due_date, recurrence_rule)
     VALUES ($1, $2, $3, $4, $5::task_priority, $6, $7)
     RETURNING *`,
    [
      userId,
      input.listId,
      input.title,
      input.description ?? null,
      input.priority ?? 'none',
      input.dueDate ?? null,
      input.recurrenceRule ?? null,
    ],
  );
  return result.rows[0];
}

/**
 * Inserts the next occurrence of a completed recurring task. The new row
 * starts active with no completed_at, and recurrence_parent_id points at
 * the root of the series (the original task, or its own parent if this
 * occurrence was itself already a generated one) so the whole series can
 * be queried together.
 */
export async function createNextRecurrence(
  completedTask: Task,
  nextDueDate: Date,
): Promise<Task> {
  const seriesRootId = completedTask.recurrence_parent_id ?? completedTask.id;
  const result = await query<Task>(
    `INSERT INTO tasks (user_id, list_id, title, description, priority, due_date, recurrence_rule, recurrence_parent_id)
     VALUES ($1, $2, $3, $4, $5::task_priority, $6, $7, $8)
     RETURNING *`,
    [
      completedTask.user_id,
      completedTask.list_id,
      completedTask.title,
      completedTask.description,
      completedTask.priority,
      nextDueDate.toISOString(),
      completedTask.recurrence_rule,
      seriesRootId,
    ],
  );
  return result.rows[0];
}

export async function findTaskById(userId: string, taskId: string): Promise<Task | null> {
  const result = await query<Task>(
    `${TASK_WITH_COUNTS_SELECT} WHERE t.id = $1 AND t.user_id = $2`,
    [taskId, userId],
  );
  return result.rows[0] ?? null;
}

/**
 * Smart-list "view" values translate to concrete date-range/status filters.
 * An explicit dueBefore/dueAfter/status in the query always wins over the
 * view's derived value, so a view can still be narrowed further by the UI.
 */
function resolveSmartView(
  filters: ListTasksQuery,
  now: Date,
): Pick<ListTasksQuery, 'status' | 'dueBefore' | 'dueAfter'> {
  if (!filters.view || filters.view === 'all') {
    return { status: filters.status, dueBefore: filters.dueBefore, dueAfter: filters.dueAfter };
  }

  if (filters.view === 'completed') {
    return { status: 'completed', dueBefore: filters.dueBefore, dueAfter: filters.dueAfter };
  }

  const range =
    filters.view === 'today'
      ? todayRange(now, filters.tzOffsetMinutes)
      : filters.view === 'tomorrow'
        ? tomorrowRange(now, filters.tzOffsetMinutes)
        : upcomingRange(now, filters.tzOffsetMinutes, filters.upcomingDays);

  return {
    status: filters.status,
    dueAfter: filters.dueAfter ?? range.start.toISOString(),
    dueBefore: filters.dueBefore ?? range.end.toISOString(),
  };
}

export async function listTasks(
  userId: string,
  filters: ListTasksQuery,
  now: Date = new Date(),
): Promise<{ tasks: Task[]; total: number }> {
  const conditions: string[] = ['t.user_id = $1'];
  const params: unknown[] = [userId];
  const { status, dueBefore, dueAfter } = resolveSmartView(filters, now);

  function addCondition(sql: string, value: unknown) {
    params.push(value);
    conditions.push(sql.replace('?', `$${params.length}`));
  }

  if (filters.listId) addCondition('t.list_id = ?', filters.listId);
  if (status) addCondition('t.status = ?', status);
  if (filters.priority) addCondition('t.priority = ?', filters.priority);
  if (dueBefore) addCondition('t.due_date < ?', dueBefore);
  if (dueAfter) addCondition('t.due_date >= ?', dueAfter);
  if (filters.search) {
    params.push(`%${filters.search}%`, `%${filters.search}%`);
    conditions.push(
      `(t.title ILIKE $${params.length - 1} OR t.description ILIKE $${params.length})`,
    );
  }

  if (filters.tag) {
    params.push(filters.tag);
    conditions.push(
      `t.id IN (SELECT task_id FROM task_tags tt JOIN tags tg ON tg.id = tt.tag_id WHERE tg.name = $${params.length})`,
    );
  }

  const whereClause = conditions.join(' AND ');
  const sortColumn = SORT_COLUMNS[filters.sortBy];
  const sortDir = filters.sortDir === 'desc' ? 'DESC' : 'ASC';
  const offset = (filters.page - 1) * filters.pageSize;

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) FROM tasks t WHERE ${whereClause}`,
    params,
  );

  const dataParams = [...params, filters.pageSize, offset];
  const tasksResult = await query<Task>(
    `${TASK_WITH_COUNTS_SELECT}
     WHERE ${whereClause}
     ORDER BY t.${sortColumn} ${sortDir} NULLS LAST, t.id ASC
     LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
    dataParams,
  );

  return { tasks: tasksResult.rows, total: Number(countResult.rows[0].count) };
}

export async function updateTask(
  userId: string,
  taskId: string,
  input: UpdateTaskInput,
): Promise<Task | null> {
  const sets: string[] = [];
  const params: unknown[] = [];

  function set(column: string, value: unknown, cast?: string) {
    params.push(value);
    sets.push(`${column} = $${params.length}${cast ? `::${cast}` : ''}`);
  }

  if (input.listId !== undefined) set('list_id', input.listId);
  if (input.title !== undefined) set('title', input.title);
  if (input.description !== undefined) set('description', input.description);
  if (input.priority !== undefined) set('priority', input.priority, 'task_priority');
  if (input.dueDate !== undefined) set('due_date', input.dueDate);
  if (input.sortOrder !== undefined) set('sort_order', input.sortOrder);
  if (input.recurrenceRule !== undefined) set('recurrence_rule', input.recurrenceRule);

  if (input.status !== undefined) {
    set('status', input.status, 'task_status');
    set('completed_at', input.status === 'completed' ? new Date() : null);
  }

  if (sets.length === 0) {
    return findTaskById(userId, taskId);
  }

  params.push(taskId, userId);
  const result = await query<Task>(
    `UPDATE tasks SET ${sets.join(', ')}
     WHERE id = $${params.length - 1} AND user_id = $${params.length}
     RETURNING *`,
    params,
  );
  return result.rows[0] ?? null;
}

/**
 * Tasks whose scheduled block overlaps [start, end), for calendar rendering.
 * An all-day task is matched by due_date instead of scheduled_start/end
 * since it has no specific time range.
 */
export async function findTasksInRange(userId: string, start: Date, end: Date): Promise<Task[]> {
  const result = await query<Task>(
    `${TASK_WITH_COUNTS_SELECT}
     WHERE t.user_id = $1
       AND (
         (t.scheduled_start IS NOT NULL AND t.scheduled_start < $3 AND COALESCE(t.scheduled_end, t.scheduled_start) >= $2)
         OR (t.is_all_day AND t.due_date >= $2 AND t.due_date < $3)
       )
     ORDER BY t.is_all_day DESC, t.scheduled_start NULLS LAST, t.due_date NULLS LAST`,
    [userId, start.toISOString(), end.toISOString()],
  );
  return result.rows;
}

export async function findAllScheduledTasks(userId: string): Promise<Task[]> {
  const result = await query<Task>(
    `${TASK_WITH_COUNTS_SELECT}
     WHERE t.user_id = $1 AND (t.scheduled_start IS NOT NULL OR t.due_date IS NOT NULL)
     ORDER BY COALESCE(t.scheduled_start, t.due_date)`,
    [userId],
  );
  return result.rows;
}

export async function rescheduleTask(
  userId: string,
  taskId: string,
  input: RescheduleTaskInput,
): Promise<Task | null> {
  const sets: string[] = ['scheduled_start = $1', 'scheduled_end = $2'];
  const params: unknown[] = [input.scheduledStart, input.scheduledEnd];

  if (input.isAllDay !== undefined) {
    params.push(input.isAllDay);
    sets.push(`is_all_day = $${params.length}`);
  }

  // Keep due_date in sync so smart lists (Today/Tomorrow/Upcoming) reflect
  // a calendar reschedule without the user having to edit it separately.
  if (input.scheduledStart) {
    params.push(input.scheduledStart);
    sets.push(`due_date = $${params.length}`);
  }

  params.push(taskId, userId);
  const result = await query<Task>(
    `UPDATE tasks SET ${sets.join(', ')}
     WHERE id = $${params.length - 1} AND user_id = $${params.length}
     RETURNING *`,
    params,
  );
  return result.rows[0] ?? null;
}

export async function deleteTask(userId: string, taskId: string): Promise<boolean> {
  const result = await query('DELETE FROM tasks WHERE id = $1 AND user_id = $2', [
    taskId,
    userId,
  ]);
  return (result.rowCount ?? 0) > 0;
}
