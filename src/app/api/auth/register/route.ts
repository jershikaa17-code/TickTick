import { NextResponse } from 'next/server';
import { withErrorHandling, ok } from '@/lib/api/response';
import { ConflictError } from '@/lib/api/errors';
import { registerSchema } from '@/lib/validation/auth';
import { hashPassword } from '@/lib/auth/password';
import { issueSession } from '@/lib/auth/issueSession';
import { withTransaction } from '@/lib/withTransaction';
import { findUserByEmail, toPublicUser } from '@/lib/repositories/userRepository';
import { createList } from '@/lib/repositories/listRepository';
import { sendVerificationEmail } from '@/lib/auth/verification';

export const POST = withErrorHandling(async (req) => {
  const body = registerSchema.parse(await req.json());

  const existing = await findUserByEmail(body.email);
  if (existing) {
    throw new ConflictError('An account with this email already exists');
  }

  const passwordHash = await hashPassword(body.password);

  const user = await withTransaction(async (client) => {
    const result = await client.query(
      `INSERT INTO users (email, name, password_hash)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [body.email, body.name, passwordHash],
    );
    const createdUser = result.rows[0];

    await createList({ userId: createdUser.id, name: 'Inbox' }, client);

    return createdUser;
  });

  await sendVerificationEmail(user);

  const res = ok({ user: toPublicUser(user) }, 201) as NextResponse;
  await issueSession(res, user);
  return res;
});
