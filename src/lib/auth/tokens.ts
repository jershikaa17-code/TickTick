import { randomBytes, createHmac } from 'node:crypto';
import { env } from '@/lib/env';

/**
 * Opaque, single-use tokens (refresh, email verification, password reset)
 * are generated randomly and stored only as an HMAC digest, so a leaked
 * database dump alone cannot be replayed as a valid token.
 */
export function generateOpaqueToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashOpaqueToken(token: string): string {
  return createHmac('sha256', env.JWT_REFRESH_SECRET).update(token).digest('hex');
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60_000);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60_000);
}
