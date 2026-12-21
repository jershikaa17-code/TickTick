import { beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as createTask } from '@/app/api/tasks/route';
import { POST as createReminder } from '@/app/api/tasks/[id]/reminders/route';
import { GET as listNotifications } from '../route';
import { POST as readAll } from '../read-all/route';
import { PATCH as markRead } from '../[id]/route';
import { resetDb, extractSetCookie, cookieHeader } from '@/test/db';
import { pool } from '@/lib/db';
import { runOnce } from '@/lib/reminderService';
import * as emailModule from '@/lib/email';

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
  vi.restoreAllMocks();
});

describe('notifications', () => {
  it('creates a notification when a reminder is delivered, and lists it with an unread count', async () => {
    const { accessToken, listId } = await registerUser('alice@example.com');
    const taskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Water the plants' }),
      }),
    );
    const { data: taskData } = await taskRes.json();

    const now = new Date('2026-08-01T09:00:00.000Z');
    await createReminder(
      authedRequest(`/api/tasks/${taskData.task.id}/reminders`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ remindAt: now.toISOString() }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );

    vi.spyOn(emailModule, 'sendEmail').mockResolvedValue(undefined);
    const result = await runOnce(now);
    expect(result.processed).toBe(1);

    const listRes = await listNotifications(authedRequest('/api/notifications', accessToken));
    const { data } = await listRes.json();
    expect(data.unreadCount).toBe(1);
    expect(data.notifications).toHaveLength(1);
    expect(data.notifications[0].title).toBe('Water the plants');
    expect(data.notifications[0].list_id).toBe(listId);
    expect(data.notifications[0].read_at).toBeNull();
  });

  it('marks a single notification read and reflects it in the unread count', async () => {
    const { accessToken, listId } = await registerUser('bob@example.com');
    const taskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Task' }),
      }),
    );
    const { data: taskData } = await taskRes.json();
    const now = new Date('2026-08-02T09:00:00.000Z');
    await createReminder(
      authedRequest(`/api/tasks/${taskData.task.id}/reminders`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ remindAt: now.toISOString() }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    vi.spyOn(emailModule, 'sendEmail').mockResolvedValue(undefined);
    await runOnce(now);

    const before = await listNotifications(authedRequest('/api/notifications', accessToken));
    const { data: beforeData } = await before.json();
    expect(beforeData.unreadCount).toBe(1);

    const markRes = await markRead(
      authedRequest(`/api/notifications/${beforeData.notifications[0].id}`, accessToken, {
        method: 'PATCH',
      }),
      { params: Promise.resolve({ id: beforeData.notifications[0].id }) },
    );
    expect(markRes.status).toBe(204);

    const after = await listNotifications(authedRequest('/api/notifications', accessToken));
    const { data: afterData } = await after.json();
    expect(afterData.unreadCount).toBe(0);
    expect(afterData.notifications[0].read_at).not.toBeNull();

    // Marking an already-read notification again is a no-op, not a 404.
    const markAgainRes = await markRead(
      authedRequest(`/api/notifications/${beforeData.notifications[0].id}`, accessToken, {
        method: 'PATCH',
      }),
      { params: Promise.resolve({ id: beforeData.notifications[0].id }) },
    );
    expect(markAgainRes.status).toBe(204);
  });

  it('returns 404 marking a notification that does not belong to the user', async () => {
    const alice = await registerUser('carol@example.com');
    const bob = await registerUser('dave@example.com');

    const taskRes = await createTask(
      authedRequest('/api/tasks', alice.accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId: alice.listId, title: 'Private task' }),
      }),
    );
    const { data: taskData } = await taskRes.json();
    const now = new Date('2026-08-03T09:00:00.000Z');
    await createReminder(
      authedRequest(`/api/tasks/${taskData.task.id}/reminders`, alice.accessToken, {
        method: 'POST',
        body: JSON.stringify({ remindAt: now.toISOString() }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    vi.spyOn(emailModule, 'sendEmail').mockResolvedValue(undefined);
    await runOnce(now);

    const aliceList = await listNotifications(authedRequest('/api/notifications', alice.accessToken));
    const { data: aliceData } = await aliceList.json();

    const res = await markRead(
      authedRequest(`/api/notifications/${aliceData.notifications[0].id}`, bob.accessToken, {
        method: 'PATCH',
      }),
      { params: Promise.resolve({ id: aliceData.notifications[0].id }) },
    );
    expect(res.status).toBe(404);
  });

  it('marks all notifications read', async () => {
    const { accessToken, listId } = await registerUser('erin@example.com');
    const taskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Task A' }),
      }),
    );
    const { data: taskData } = await taskRes.json();
    const task2Res = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Task B' }),
      }),
    );
    const { data: task2Data } = await task2Res.json();

    const now = new Date('2026-08-04T09:00:00.000Z');
    for (const t of [taskData.task.id, task2Data.task.id]) {
      await createReminder(
        authedRequest(`/api/tasks/${t}/reminders`, accessToken, {
          method: 'POST',
          body: JSON.stringify({ remindAt: now.toISOString() }),
        }),
        { params: Promise.resolve({ id: t }) },
      );
    }
    vi.spyOn(emailModule, 'sendEmail').mockResolvedValue(undefined);
    const result = await runOnce(now);
    expect(result.processed).toBe(2);

    const readAllRes = await readAll(authedRequest('/api/notifications/read-all', accessToken, { method: 'POST' }));
    expect(readAllRes.status).toBe(204);

    const after = await listNotifications(authedRequest('/api/notifications', accessToken));
    const { data: afterData } = await after.json();
    expect(afterData.unreadCount).toBe(0);
  });
});
