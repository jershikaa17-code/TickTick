import { query } from '@/lib/db';
import type { UpdateSubtaskInput } from '@/lib/validation/subtask';

export interface Subtask {
  id: string;
  task_id: string;
  title: string;
  is_completed: boolean;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

export async function createSubtask(taskId: string, title: string): Promise<Subtask> {
  const result = await query<Subtask>(
    `INSERT INTO subtasks (task_id, title) VALUES ($1, $2) RETURNING *`,
    [taskId, title],
  );
  return result.rows[0];
}

export async function listSubtasksForTask(taskId: string): Promise<Subtask[]> {
  const result = await query<Subtask>(
    'SELECT * FROM subtasks WHERE task_id = $1 ORDER BY sort_order, created_at',
    [taskId],
  );
  return result.rows;
}

export async function findSubtaskById(taskId: string, subtaskId: string): Promise<Subtask | null> {
  const result = await query<Subtask>('SELECT * FROM subtasks WHERE id = $1 AND task_id = $2', [
    subtaskId,
    taskId,
  ]);
  return result.rows[0] ?? null;
}

export async function updateSubtask(
  taskId: string,
  subtaskId: string,
  input: UpdateSubtaskInput,
): Promise<Subtask | null> {
  const sets: string[] = [];
  const params: unknown[] = [];

  function set(column: string, value: unknown) {
    params.push(value);
    sets.push(`${column} = $${params.length}`);
  }

  if (input.title !== undefined) set('title', input.title);
  if (input.isCompleted !== undefined) set('is_completed', input.isCompleted);
  if (input.sortOrder !== undefined) set('sort_order', input.sortOrder);

  if (sets.length === 0) {
    return findSubtaskById(taskId, subtaskId);
  }

  params.push(subtaskId, taskId);
  const result = await query<Subtask>(
    `UPDATE subtasks SET ${sets.join(', ')}
     WHERE id = $${params.length - 1} AND task_id = $${params.length}
     RETURNING *`,
    params,
  );
  return result.rows[0] ?? null;
}

export async function deleteSubtask(taskId: string, subtaskId: string): Promise<boolean> {
  const result = await query('DELETE FROM subtasks WHERE id = $1 AND task_id = $2', [
    subtaskId,
    taskId,
  ]);
  return (result.rowCount ?? 0) > 0;
}
