import { beforeEach, describe, expect, it } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as createList } from '@/app/api/lists/route';
import { POST as createTask } from '@/app/api/tasks/route';
import { PATCH as updateTask } from '@/app/api/tasks/[id]/route';
import { GET as getOverview } from '../overview/route';
import { GET as getCurve } from '../completion-curve/route';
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

describe('stats', () => {
  it('reports task and list totals, and a completion curve', async () => {
    const { accessToken } = await registerUser('alice@example.com');

    const listRes = await createList(
      authedRequest('/api/lists', accessToken, { method: 'POST', body: JSON.stringify({ name: 'Inbox' }) }),
    );
    const { data: listData } = await listRes.json();

    const taskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ title: 'Ship it', listId: listData.list.id }),
      }),
    );
    const { data: taskData } = await taskRes.json();

    await updateTask(
      authedRequest(`/api/tasks/${taskData.task.id}`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed' }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );

    const overviewRes = await getOverview(authedRequest('/api/stats/overview', accessToken));
    const overviewBody = await overviewRes.json();
    expect(overviewBody.data.tasks.totalTasks).toBe(1);
    expect(overviewBody.data.tasks.totalCompleted).toBe(1);
    expect(overviewBody.data.tasks.totalLists).toBeGreaterThanOrEqual(1);

    const curveRes = await getCurve(
      new Request(`${BASE_URL}/api/stats/completion-curve?days=7`, {
        headers: { cookie: cookieHeader({ access_token: accessToken }) },
      }),
    );
    const curveBody = await curveRes.json();
    expect(curveBody.data.curve).toHaveLength(7);
    const total = curveBody.data.curve.reduce((sum: number, p: { completed: number }) => sum + p.completed, 0);
    expect(total).toBe(1);
  });
});
