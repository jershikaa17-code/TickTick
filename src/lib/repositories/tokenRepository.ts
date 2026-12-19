import { query } from '@/lib/db';

interface TokenRow {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  used_at: Date | null;
  created_at: Date;
}

async function storeToken(
  table: 'password_reset_tokens' | 'email_verification_tokens',
  input: { userId: string; tokenHash: string; expiresAt: Date },
): Promise<void> {
  await query(
    `INSERT INTO ${table} (user_id, token_hash, expires_at) VALUES ($1, $2, $3)`,
    [input.userId, input.tokenHash, input.expiresAt],
  );
}

async function findValidToken(
  table: 'password_reset_tokens' | 'email_verification_tokens',
  tokenHash: string,
): Promise<TokenRow | null> {
  const result = await query<TokenRow>(
    `SELECT * FROM ${table} WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now()`,
    [tokenHash],
  );
  return result.rows[0] ?? null;
}

async function markTokenUsed(
  table: 'password_reset_tokens' | 'email_verification_tokens',
  tokenHash: string,
): Promise<void> {
  await query(`UPDATE ${table} SET used_at = now() WHERE token_hash = $1`, [tokenHash]);
}

export const storePasswordResetToken = (input: {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}) => storeToken('password_reset_tokens', input);

export const findValidPasswordResetToken = (tokenHash: string) =>
  findValidToken('password_reset_tokens', tokenHash);

export const markPasswordResetTokenUsed = (tokenHash: string) =>
  markTokenUsed('password_reset_tokens', tokenHash);

export const storeEmailVerificationToken = (input: {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}) => storeToken('email_verification_tokens', input);

export const findValidEmailVerificationToken = (tokenHash: string) =>
  findValidToken('email_verification_tokens', tokenHash);

export const markEmailVerificationTokenUsed = (tokenHash: string) =>
  markTokenUsed('email_verification_tokens', tokenHash);
