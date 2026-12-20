import { query } from '@/lib/db';

export interface Tag {
  id: string;
  user_id: string;
  name: string;
  color: string | null;
  created_at: Date;
}

export async function createTag(input: {
  userId: string;
  name: string;
  color?: string;
}): Promise<Tag> {
  const result = await query<Tag>(
    `INSERT INTO tags (user_id, name, color) VALUES ($1, $2, $3) RETURNING *`,
    [input.userId, input.name, input.color ?? null],
  );
  return result.rows[0];
}

export async function findTagById(userId: string, tagId: string): Promise<Tag | null> {
  const result = await query<Tag>('SELECT * FROM tags WHERE id = $1 AND user_id = $2', [
    tagId,
    userId,
  ]);
  return result.rows[0] ?? null;
}

export async function listTagsForUser(userId: string): Promise<Tag[]> {
  const result = await query<Tag>('SELECT * FROM tags WHERE user_id = $1 ORDER BY name', [
    userId,
  ]);
  return result.rows;
}

export async function deleteTag(userId: string, tagId: string): Promise<boolean> {
  const result = await query('DELETE FROM tags WHERE id = $1 AND user_id = $2', [tagId, userId]);
  return (result.rowCount ?? 0) > 0;
}

export async function attachTagToTask(taskId: string, tagId: string): Promise<void> {
  await query(
    `INSERT INTO task_tags (task_id, tag_id) VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [taskId, tagId],
  );
}

export async function detachTagFromTask(taskId: string, tagId: string): Promise<boolean> {
  const result = await query('DELETE FROM task_tags WHERE task_id = $1 AND tag_id = $2', [
    taskId,
    tagId,
  ]);
  return (result.rowCount ?? 0) > 0;
}

export async function listTagsForTask(taskId: string): Promise<Tag[]> {
  const result = await query<Tag>(
    `SELECT t.* FROM tags t
     JOIN task_tags tt ON tt.tag_id = t.id
     WHERE tt.task_id = $1
     ORDER BY t.name`,
    [taskId],
  );
  return result.rows;
}
