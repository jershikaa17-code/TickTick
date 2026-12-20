import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as createTask, GET as listTasks } from '../route';
import { PATCH as patchTask } from '../[id]/route';
import { resetDb, extractSetCookie, cookieHeader } from '@/test/db';
import { pool } from '@/lib/db';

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
  const body = await res.json();

  const listResult = await pool.query<{ id: string }>(
    'SELECT id FROM lists WHERE user_id = $1 LIMIT 1',
    [body.data.user.id],
  );

  return { accessToken, listId: listResult.rows[0].id };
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

afterEach(() => {
  vi.useRealTimers();
});

describe('smart list views', () => {
  it('separates today, tomorrow and the day after into the correct views', async () => {
    const { accessToken, listId } = await registerUser('alice@example.com');

    const now = new Date();
    const startOfTodayUtc = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 12),
    );
    const todayDue = startOfTodayUtc.toISOString();
    const tomorrowDue = new Date(startOfTodayUtc.getTime() + 24 * 60 * 60 * 1000).toISOString();
    const dayAfterDue = new Date(startOfTodayUtc.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString();

    async function makeTask(title: string, dueDate: string) {
      await createTask(
        authedRequest('/api/tasks', accessToken, {
          method: 'POST',
          body: JSON.stringify({ listId, title, dueDate }),
        }),
      );
    }

    await makeTask('Due today', todayDue);
    await makeTask('Due tomorrow', tomorrowDue);
    await makeTask('Due in two days', dayAfterDue);

    const todayRes = await listTasks(
      authedRequest('/api/tasks?view=today&tzOffsetMinutes=0', accessToken),
    );
    const todayBody = await todayRes.json();
    expect(todayBody.data.tasks).toHaveLength(1);
    expect(todayBody.data.tasks[0].title).toBe('Due today');

    const tomorrowRes = await listTasks(
      authedRequest('/api/tasks?view=tomorrow&tzOffsetMinutes=0', accessToken),
    );
    const tomorrowBody = await tomorrowRes.json();
    expect(tomorrowBody.data.tasks).toHaveLength(1);
    expect(tomorrowBody.data.tasks[0].title).toBe('Due tomorrow');

    const upcomingRes = await listTasks(
      authedRequest('/api/tasks?view=upcoming&tzOffsetMinutes=0&upcomingDays=3', accessToken),
    );
    const upcomingBody = await upcomingRes.json();
    expect(upcomingBody.data.tasks).toHaveLength(3);
  });

  it('respects a non-UTC timezone offset at the boundary', async () => {
    // Pinned so the route handler's own `new Date()` (not just this test's
    // fixture dates) lands at a fixed instant — otherwise this test flakes
    // whenever the suite happens to run near the UTC/IST day boundary.
    vi.useFakeTimers();
    vi.setSystemTime(new Date(Date.UTC(2026, 5, 1, 12, 0)));

    const { accessToken, listId } = await registerUser('bob@example.com');

    // 23:30 UTC is already the next calendar day in IST (+330 minutes).
    const now = new Date();
    const lateUtc = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 30),
    );
    const nextDayIstMorning = new Date(lateUtc.getTime() + 2 * 60 * 60 * 1000); // 01:30 UTC next day

    await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({
          listId,
          title: 'IST tomorrow task',
          dueDate: nextDayIstMorning.toISOString(),
        }),
      }),
    );

    // From UTC's perspective "today" is lateUtc's date; from IST's perspective
    // it's already tomorrow. Query "today" with IST offset should NOT include it.
    const todayIstRes = await listTasks(
      authedRequest('/api/tasks?view=today&tzOffsetMinutes=330', accessToken),
    );
    const todayIstBody = await todayIstRes.json();
    expect(todayIstBody.data.tasks).toHaveLength(0);
  });

  it('completed view only shows completed tasks and excludes them from "all"', async () => {
    const { accessToken, listId } = await registerUser('carol@example.com');

    const createRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Will complete' }),
      }),
    );
    const { data } = await createRes.json();
    await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Stays active' }),
      }),
    );

    await patchTask(
      authedRequest(`/api/tasks/${data.task.id}`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed' }),
      }),
      { params: Promise.resolve({ id: data.task.id }) },
    );

    const completedRes = await listTasks(authedRequest('/api/tasks?view=completed', accessToken));
    const completedBody = await completedRes.json();
    expect(completedBody.data.tasks).toHaveLength(1);
    expect(completedBody.data.tasks[0].title).toBe('Will complete');

    const allRes = await listTasks(authedRequest('/api/tasks?view=all', accessToken));
    const allBody = await allRes.json();
    expect(allBody.data.tasks).toHaveLength(2);
  });
});
