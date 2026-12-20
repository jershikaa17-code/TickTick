import { beforeEach, describe, expect, it } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { GET as listHabits, POST as createHabit } from '../route';
import { GET as getHabit } from '../[id]/route';
import { POST as checkin } from '../[id]/checkins/route';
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

describe('habits', () => {
  it('creates a habit and checks in, computing streak', async () => {
    const { accessToken } = await registerUser('alice@example.com');

    const createRes = await createHabit(
      authedRequest('/api/habits', accessToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'Read 20 pages', frequency: 'daily', goalPerPeriod: 1 }),
      }),
    );
    expect(createRes.status).toBe(201);
    const { data: createData } = await createRes.json();

    const today = new Date().toISOString().slice(0, 10);
    const checkinRes = await checkin(
      authedRequest(`/api/habits/${createData.habit.id}/checkins`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ date: today }),
      }),
      { params: Promise.resolve({ id: createData.habit.id }) },
    );
    expect(checkinRes.status).toBe(201);

    const detailRes = await getHabit(
      authedRequest(`/api/habits/${createData.habit.id}`, accessToken),
      { params: Promise.resolve({ id: createData.habit.id }) },
    );
    const { data: detailData } = await detailRes.json();
    expect(detailData.currentStreak).toBe(1);
    expect(detailData.checkins).toHaveLength(1);
  });

  it('lists habits for the authenticated user only', async () => {
    const { accessToken: aliceToken } = await registerUser('alice2@example.com');
    const { accessToken: bobToken } = await registerUser('bob2@example.com');

    await createHabit(
      authedRequest('/api/habits', aliceToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'Drink water', frequency: 'daily', goalPerPeriod: 1 }),
      }),
    );
    await createHabit(
      authedRequest('/api/habits', bobToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'Meditate', frequency: 'daily', goalPerPeriod: 1 }),
      }),
    );

    const listRes = await listHabits(authedRequest('/api/habits', aliceToken));
    const { data } = await listRes.json();
    expect(data.habits).toHaveLength(1);
    expect(data.habits[0].name).toBe('Drink water');
  });
});
