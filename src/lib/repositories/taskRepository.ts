import { query } from '@/lib/db';
import type { CreateTaskInput, ListTasksQuery, UpdateTaskInput } from '@/lib/validation/task';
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
}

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
    `INSERT INTO tasks (user_id, list_id, title, description, priority, due_date)
     VALUES ($1, $2, $3, $4, $5::task_priority, $6)
     RETURNING *`,
    [
      userId,
      input.listId,
      input.title,
      input.description ?? null,
      input.priority ?? 'none',
      input.dueDate ?? null,
    ],
  );
  return result.rows[0];
}

export async function findTaskById(userId: string, taskId: string): Promise<Task | null> {
  const result = await query<Task>('SELECT * FROM tasks WHERE id = $1 AND user_id = $2', [
    taskId,
    userId,
  ]);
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
  const conditions: string[] = ['user_id = $1'];
  const params: unknown[] = [userId];
  const { status, dueBefore, dueAfter } = resolveSmartView(filters, now);

  function addCondition(sql: string, value: unknown) {
    params.push(value);
    conditions.push(sql.replace('?', `$${params.length}`));
  }

  if (filters.listId) addCondition('list_id = ?', filters.listId);
  if (status) addCondition('status = ?', status);
  if (filters.priority) addCondition('priority = ?', filters.priority);
  if (dueBefore) addCondition('due_date < ?', dueBefore);
  if (dueAfter) addCondition('due_date >= ?', dueAfter);
  if (filters.search) {
    params.push(`%${filters.search}%`, `%${filters.search}%`);
    conditions.push(`(title ILIKE $${params.length - 1} OR description ILIKE $${params.length})`);
  }

  if (filters.tag) {
    params.push(filters.tag);
    conditions.push(
      `id IN (SELECT task_id FROM task_tags tt JOIN tags t ON t.id = tt.tag_id WHERE t.name = $${params.length})`,
    );
  }

  const whereClause = conditions.join(' AND ');
  const sortColumn = SORT_COLUMNS[filters.sortBy];
  const sortDir = filters.sortDir === 'desc' ? 'DESC' : 'ASC';
  const offset = (filters.page - 1) * filters.pageSize;

  const countResult = await query<{ count: string }>(
    `SELECT COUNT(*) FROM tasks WHERE ${whereClause}`,
    params,
  );

  const dataParams = [...params, filters.pageSize, offset];
  const tasksResult = await query<Task>(
    `SELECT * FROM tasks
     WHERE ${whereClause}
     ORDER BY ${sortColumn} ${sortDir} NULLS LAST, id ASC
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

export async function deleteTask(userId: string, taskId: string): Promise<boolean> {
  const result = await query('DELETE FROM tasks WHERE id = $1 AND user_id = $2', [
    taskId,
    userId,
  ]);
  return (result.rowCount ?? 0) > 0;
}
