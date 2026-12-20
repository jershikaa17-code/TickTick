import { beforeEach, describe, expect, it } from 'vitest';
import { POST as register } from '../register/route';
import { POST as login } from '../login/route';
import { POST as logout } from '../logout/route';
import { POST as refresh } from '../refresh/route';
import { GET as me } from '../me/route';
import { resetDb, extractSetCookie, cookieHeader } from '@/test/db';

const BASE_URL = 'http://localhost';

function jsonRequest(path: string, body: unknown, cookies?: Record<string, string>) {
  return new Request(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cookies ? { cookie: cookieHeader(cookies) } : {}),
    },
    body: JSON.stringify(body),
  });
}

async function registerUser(email: string) {
  const res = await register(
    jsonRequest('/api/auth/register', { email, name: 'Test User', password: 'password123' }),
  );
  const accessToken = extractSetCookie(res, 'access_token')!;
  const refreshToken = extractSetCookie(res, 'refresh_token')!;
  return { res, accessToken, refreshToken };
}

beforeEach(async () => {
  await resetDb();
});

describe('POST /api/auth/register', () => {
  it('creates a user and returns a session', async () => {
    const { res, accessToken } = await registerUser('alice@example.com');
    expect(res.status).toBe(201);
    expect(accessToken).toBeTruthy();

    const body = await res.clone().json();
    expect(body.data.user.email).toBe('alice@example.com');
    expect(body.data.user.password_hash).toBeUndefined();
  });

  it('rejects a duplicate email', async () => {
    await registerUser('bob@example.com');
    const res = await register(
      jsonRequest('/api/auth/register', {
        email: 'bob@example.com',
        name: 'Bob Two',
        password: 'password123',
      }),
    );
    expect(res.status).toBe(409);
  });

  it('rejects invalid registration input', async () => {
    const res = await register(
      jsonRequest('/api/auth/register', { email: 'not-an-email', name: '', password: '123' }),
    );
    expect(res.status).toBe(422);
  });
});

describe('POST /api/auth/login', () => {
  it('logs in with correct credentials', async () => {
    await registerUser('carol@example.com');
    const res = await login(
      jsonRequest('/api/auth/login', { email: 'carol@example.com', password: 'password123' }),
    );
    expect(res.status).toBe(200);
    expect(extractSetCookie(res, 'access_token')).toBeTruthy();
  });

  it('rejects an incorrect password', async () => {
    await registerUser('dave@example.com');
    const res = await login(
      jsonRequest('/api/auth/login', { email: 'dave@example.com', password: 'wrong-password' }),
    );
    expect(res.status).toBe(401);
  });

  it(
    'locks out after too many failed attempts',
    async () => {
      await registerUser('erin@example.com');

      let lastStatus = 0;
      for (let i = 0; i < 6; i += 1) {
        const res = await login(
          jsonRequest('/api/auth/login', { email: 'erin@example.com', password: 'wrong-password' }),
        );
        lastStatus = res.status;
      }

      expect(lastStatus).toBe(429);
    },
    // 6 sequential bcrypt comparisons (12 salt rounds each) can legitimately
    // take longer than the default 5s timeout under load.
    15_000,
  );
});

describe('GET /api/auth/me', () => {
  it('rejects a request with no token', async () => {
    const res = await me(new Request(`${BASE_URL}/api/auth/me`));
    expect(res.status).toBe(401);
  });

  it('rejects an invalid token', async () => {
    const res = await me(
      new Request(`${BASE_URL}/api/auth/me`, {
        headers: { cookie: cookieHeader({ access_token: 'not-a-real-token' }) },
      }),
    );
    expect(res.status).toBe(401);
  });

  it('returns the current user for a valid token', async () => {
    const { accessToken } = await registerUser('frank@example.com');
    const res = await me(
      new Request(`${BASE_URL}/api/auth/me`, {
        headers: { cookie: cookieHeader({ access_token: accessToken }) },
      }),
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.user.email).toBe('frank@example.com');
  });
});

describe('POST /api/auth/refresh and /api/auth/logout', () => {
  it('rotates the refresh token and issues a new session', async () => {
    const { refreshToken } = await registerUser('grace@example.com');

    const res = await refresh(
      new Request(`${BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: { cookie: cookieHeader({ refresh_token: refreshToken }) },
      }),
    );
    expect(res.status).toBe(200);
    expect(extractSetCookie(res, 'access_token')).toBeTruthy();

    // The original refresh token is single-use and must now be rejected.
    const reuseRes = await refresh(
      new Request(`${BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: { cookie: cookieHeader({ refresh_token: refreshToken }) },
      }),
    );
    expect(reuseRes.status).toBe(401);
  });

  it('revokes the refresh token on logout', async () => {
    const { refreshToken } = await registerUser('heidi@example.com');

    const logoutRes = await logout(
      new Request(`${BASE_URL}/api/auth/logout`, {
        method: 'POST',
        headers: { cookie: cookieHeader({ refresh_token: refreshToken }) },
      }),
    );
    expect(logoutRes.status).toBe(204);

    const refreshRes = await refresh(
      new Request(`${BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: { cookie: cookieHeader({ refresh_token: refreshToken }) },
      }),
    );
    expect(refreshRes.status).toBe(401);
  });
});
