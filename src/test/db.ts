import { pool } from '@/lib/db';

export async function resetDb(): Promise<void> {
  await pool.query(
    'TRUNCATE TABLE refresh_tokens, password_reset_tokens, email_verification_tokens, billing_webhook_events, tasks, lists, users RESTART IDENTITY CASCADE',
  );
}

export function extractSetCookie(res: Response, name: string): string | undefined {
  const headers = res.headers.getSetCookie?.() ?? [];
  const match = headers.find((h) => h.startsWith(`${name}=`));
  if (!match) return undefined;
  return match.split(';')[0].split('=').slice(1).join('=');
}

export function cookieHeader(cookies: Record<string, string>): string {
  return Object.entries(cookies)
    .map(([key, value]) => `${key}=${value}`)
    .join('; ');
}
