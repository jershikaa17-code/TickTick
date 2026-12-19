import { query } from '@/lib/db';

export interface User {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  avatar_url: string | null;
  email_verified: boolean;
  created_at: Date;
  updated_at: Date;
}

export type PublicUser = Omit<User, 'password_hash'>;

export function toPublicUser(user: User): PublicUser {
  const publicUser: Partial<User> = { ...user };
  delete publicUser.password_hash;
  return publicUser as PublicUser;
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const result = await query<User>('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0] ?? null;
}

export async function findUserById(id: string): Promise<User | null> {
  const result = await query<User>('SELECT * FROM users WHERE id = $1', [id]);
  return result.rows[0] ?? null;
}

export async function createUser(input: {
  email: string;
  name: string;
  passwordHash: string;
}): Promise<User> {
  const result = await query<User>(
    `INSERT INTO users (email, name, password_hash)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [input.email, input.name, input.passwordHash],
  );
  return result.rows[0];
}

export async function updateUserPassword(userId: string, passwordHash: string): Promise<void> {
  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, userId]);
}

export async function markEmailVerified(userId: string): Promise<void> {
  await query('UPDATE users SET email_verified = true WHERE id = $1', [userId]);
}

export async function updateUserProfile(
  userId: string,
  input: { name?: string; avatarUrl?: string },
): Promise<User | null> {
  const result = await query<User>(
    `UPDATE users
     SET name = COALESCE($2, name),
         avatar_url = COALESCE($3, avatar_url)
     WHERE id = $1
     RETURNING *`,
    [userId, input.name ?? null, input.avatarUrl ?? null],
  );
  return result.rows[0] ?? null;
}
