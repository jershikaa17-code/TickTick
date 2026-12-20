import { beforeEach, describe, expect, it } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { GET as listSessions, POST as startSession } from '../sessions/route';
import { POST as completeSession } from '../sessions/[id]/complete/route';
import { GET as getStats } from '../stats/route';
import { resetDb, extractSetCookie, cookieHeader } from '@/test/db';

const BASE_URL = 'http://localhost';

async function registerUser(email: string) {
  const res = await register(
    new Request(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name: 'Test User', password: 'password123' }),
    }),
  );
  const accessToken = extractSetCookie(res, 'access_token')!;
  return { accessToken };
}

function authedRequest(path: string, accessToken: string, init?: RequestInit) {
  return new Request(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      cookie: cookieHeader({ access_token: accessToken }),
      ...init?.headers,
    },
  });
}

beforeEach(async () => {
  await resetDb();
});

describe('pomodoro sessions', () => {
  it('starts and completes a session, recording duration', async () => {
    const { accessToken } = await registerUser('alice@example.com');

    const startRes = await startSession(
      authedRequest('/api/pomodoro/sessions', accessToken, {
        method: 'POST',
        body: JSON.stringify({ startedAt: '2026-06-01T09:00:00.000Z' }),
      }),
    );
    expect(startRes.status).toBe(201);
    const { data: startData } = await startRes.json();
    expect(startData.session.ended_at).toBeNull();

    const completeRes = await completeSession(
      authedRequest(`/api/pomodoro/sessions/${startData.session.id}/complete`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ endedAt: '2026-06-01T09:25:00.000Z' }),
      }),
      { params: Promise.resolve({ id: startData.session.id }) },
    );
    expect(completeRes.status).toBe(200);
    const { data: completeData } = await completeRes.json();
    expect(completeData.session.duration_seconds).toBe(25 * 60);
  });

  it('rejects completing an already-completed session', async () => {
    const { accessToken } = await registerUser('bob@example.com');
    const startRes = await startSession(
      authedRequest('/api/pomodoro/sessions', accessToken, { method: 'POST', body: JSON.stringify({}) }),
    );
    const { data } = await startRes.json();

    await completeSession(
      authedRequest(`/api/pomodoro/sessions/${data.session.id}/complete`, accessToken, {
        method: 'POST',
        body: JSON.stringify({}),
      }),
      { params: Promise.resolve({ id: data.session.id }) },
    );

    const secondRes = await completeSession(
      authedRequest(`/api/pomodoro/sessions/${data.session.id}/complete`, accessToken, {
        method: 'POST',
        body: JSON.stringify({}),
      }),
      { params: Promise.resolve({ id: data.session.id }) },
    );
    expect(secondRes.status).toBe(404);
  });

  it('aggregates focus stats correctly', async () => {
    const { accessToken } = await registerUser('carol@example.com');

    const startRes = await startSession(
      authedRequest('/api/pomodoro/sessions', accessToken, {
        method: 'POST',
        body: JSON.stringify({ startedAt: new Date().toISOString() }),
      }),
    );
    const { data } = await startRes.json();
    await completeSession(
      authedRequest(`/api/pomodoro/sessions/${data.session.id}/complete`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ endedAt: new Date(Date.now() + 10 * 60_000).toISOString() }),
      }),
      { params: Promise.resolve({ id: data.session.id }) },
    );

    const statsRes = await getStats(authedRequest('/api/pomodoro/stats', accessToken));
    const statsBody = await statsRes.json();
    expect(statsBody.data.stats.todayCount).toBe(1);
    expect(statsBody.data.stats.todaySeconds).toBeGreaterThanOrEqual(599);
    expect(statsBody.data.stats.totalCount).toBe(1);
  });

  it('lists only completed sessions for a given day', async () => {
    const { accessToken } = await registerUser('dave@example.com');

    await startSession(
      authedRequest('/api/pomodoro/sessions', accessToken, {
        method: 'POST',
        body: JSON.stringify({ startedAt: new Date().toISOString() }),
      }),
    );

    const listRes = await listSessions(authedRequest('/api/pomodoro/sessions', accessToken));
    const listBody = await listRes.json();
    // The started-but-not-completed session must not appear.
    expect(listBody.data.sessions).toHaveLength(0);
  });
});
