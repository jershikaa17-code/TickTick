import type { PoolClient } from 'pg';
import { query } from '@/lib/db';
import type { UpdateListInput } from '@/lib/validation/list';

export interface List {
  id: string;
  user_id: string;
  name: string;
  color: string | null;
  parent_list_id: string | null;
  is_folder: boolean;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

const INSERT_LIST_SQL = `
  INSERT INTO lists (user_id, name, color, parent_list_id, is_folder)
  VALUES ($1, $2, $3, $4, $5)
  RETURNING *
`;

export async function createList(
  input: { userId: string; name: string; color?: string; parentListId?: string; isFolder?: boolean },
  client?: PoolClient,
): Promise<List> {
  const params = [
    input.userId,
    input.name,
    input.color ?? null,
    input.parentListId ?? null,
    input.isFolder ?? false,
  ];
  const result = client
    ? await client.query<List>(INSERT_LIST_SQL, params)
    : await query<List>(INSERT_LIST_SQL, params);
  return result.rows[0];
}

export async function findListById(userId: string, listId: string): Promise<List | null> {
  const result = await query<List>('SELECT * FROM lists WHERE id = $1 AND user_id = $2', [
    listId,
    userId,
  ]);
  return result.rows[0] ?? null;
}

export async function listListsForUser(userId: string): Promise<List[]> {
  const result = await query<List>(
    'SELECT * FROM lists WHERE user_id = $1 ORDER BY sort_order, created_at',
    [userId],
  );
  return result.rows;
}

export async function updateList(
  userId: string,
  listId: string,
  input: UpdateListInput,
): Promise<List | null> {
  const sets: string[] = [];
  const params: unknown[] = [];

  function set(column: string, value: unknown) {
    params.push(value);
    sets.push(`${column} = $${params.length}`);
  }

  if (input.name !== undefined) set('name', input.name);
  if (input.color !== undefined) set('color', input.color);
  if (input.parentListId !== undefined) set('parent_list_id', input.parentListId);
  if (input.sortOrder !== undefined) set('sort_order', input.sortOrder);

  if (sets.length === 0) {
    return findListById(userId, listId);
  }

  params.push(listId, userId);
  const result = await query<List>(
    `UPDATE lists SET ${sets.join(', ')}
     WHERE id = $${params.length - 1} AND user_id = $${params.length}
     RETURNING *`,
    params,
  );
  return result.rows[0] ?? null;
}

// Cascade (ON DELETE CASCADE on tasks.list_id, lists.parent_list_id) is the
// defined deletion policy: deleting a list removes its tasks, and deleting a
// folder removes everything nested under it.
export async function deleteList(userId: string, listId: string): Promise<boolean> {
  const result = await query('DELETE FROM lists WHERE id = $1 AND user_id = $2', [
    listId,
    userId,
  ]);
  return (result.rowCount ?? 0) > 0;
}
