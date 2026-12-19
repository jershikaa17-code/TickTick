import type { PoolClient } from 'pg';
import { query } from '@/lib/db';

export interface List {
  id: string;
  user_id: string;
  name: string;
  color: string | null;
  sort_order: number;
  created_at: Date;
  updated_at: Date;
}

const INSERT_LIST_SQL = `
  INSERT INTO lists (user_id, name, color)
  VALUES ($1, $2, $3)
  RETURNING *
`;

export async function createList(
  input: { userId: string; name: string; color?: string },
  client?: PoolClient,
): Promise<List> {
  const params = [input.userId, input.name, input.color ?? null];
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
