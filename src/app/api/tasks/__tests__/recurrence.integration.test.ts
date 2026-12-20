import { beforeEach, describe, expect, it } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as createTask } from '../route';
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

describe('recurring task completion', () => {
  it('generates the next occurrence with the correct due date when completed', async () => {
    const { accessToken, listId } = await registerUser('alice@example.com');

    const dueDate = new Date('2026-06-01T09:00:00.000Z');
    const createRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({
          listId,
          title: 'Water plants',
          dueDate: dueDate.toISOString(),
          recurrenceRule: 'FREQ=WEEKLY;INTERVAL=1',
        }),
      }),
    );
    const { data: createData } = await createRes.json();

    const completeRes = await patchTask(
      authedRequest(`/api/tasks/${createData.task.id}`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed' }),
      }),
      { params: Promise.resolve({ id: createData.task.id }) },
    );
    expect(completeRes.status).toBe(200);
    const completeBody = await completeRes.json();

    expect(completeBody.data.task.status).toBe('completed');
    expect(completeBody.data.nextOccurrence).toBeDefined();
    expect(completeBody.data.nextOccurrence.title).toBe('Water plants');
    expect(completeBody.data.nextOccurrence.status).toBe('active');
    expect(completeBody.data.nextOccurrence.due_date).toBe('2026-06-08T09:00:00.000Z');
    expect(completeBody.data.nextOccurrence.recurrence_parent_id).toBe(createData.task.id);
  });

  it('does not generate an occurrence for a non-recurring task', async () => {
    const { accessToken, listId } = await registerUser('bob@example.com');

    const createRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'One-off task' }),
      }),
    );
    const { data } = await createRes.json();

    const completeRes = await patchTask(
      authedRequest(`/api/tasks/${data.task.id}`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed' }),
      }),
      { params: Promise.resolve({ id: data.task.id }) },
    );
    const completeBody = await completeRes.json();
    expect(completeBody.data.nextOccurrence).toBeUndefined();
  });

  it('does not re-generate an occurrence when re-saving an already-completed task', async () => {
    const { accessToken, listId } = await registerUser('carol@example.com');

    const createRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Daily standup', recurrenceRule: 'FREQ=DAILY' }),
      }),
    );
    const { data } = await createRes.json();

    await patchTask(
      authedRequest(`/api/tasks/${data.task.id}`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed' }),
      }),
      { params: Promise.resolve({ id: data.task.id }) },
    );

    // Re-saving the already-completed task (e.g. editing its title) must not
    // spawn a second occurrence.
    const secondPatchRes = await patchTask(
      authedRequest(`/api/tasks/${data.task.id}`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed', title: 'Daily standup (edited)' }),
      }),
      { params: Promise.resolve({ id: data.task.id }) },
    );
    const secondPatchBody = await secondPatchRes.json();
    expect(secondPatchBody.data.nextOccurrence).toBeUndefined();
  });
});
