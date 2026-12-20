import { beforeEach, describe, expect, it, vi } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as createTask } from '../route';
import { POST as createReminder, GET as listReminders } from '../[id]/reminders/route';
import { DELETE as deleteReminder } from '../[id]/reminders/[reminderId]/route';
import { resetDb, extractSetCookie, cookieHeader } from '@/test/db';
import { pool } from '@/lib/db';
import { findDueReminders, markReminderDelivered } from '@/lib/repositories/reminderRepository';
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

describe('reminders API', () => {
  it('creates, lists and deletes a reminder', async () => {
    const { accessToken, listId } = await registerUser('alice@example.com');
    const taskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Call dentist' }),
      }),
    );
    const { data: taskData } = await taskRes.json();

    const remindAt = new Date('2026-07-01T08:00:00.000Z').toISOString();
    const createRes = await createReminder(
      authedRequest(`/api/tasks/${taskData.task.id}/reminders`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ remindAt }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    expect(createRes.status).toBe(201);
    const { data: reminderData } = await createRes.json();

    const listRes = await listReminders(
      authedRequest(`/api/tasks/${taskData.task.id}/reminders`, accessToken),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    const listBody = await listRes.json();
    expect(listBody.data.reminders).toHaveLength(1);

    const deleteRes = await deleteReminder(
      authedRequest(`/api/tasks/${taskData.task.id}/reminders/${reminderData.reminder.id}`, accessToken, {
        method: 'DELETE',
      }),
      { params: Promise.resolve({ id: taskData.task.id, reminderId: reminderData.reminder.id }) },
    );
    expect(deleteRes.status).toBe(204);
  });
});

describe('reminder scheduling (worker)', () => {
  it('marks a due reminder delivered exactly once and skips a future one', async () => {
    const { accessToken, listId } = await registerUser('bob@example.com');
    const taskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Pay rent' }),
      }),
    );
    const { data: taskData } = await taskRes.json();

    const now = new Date('2026-07-01T12:00:00.000Z');
    const dueReminderAt = new Date(now.getTime() - 60_000).toISOString();
    const futureReminderAt = new Date(now.getTime() + 60_000).toISOString();

    await createReminder(
      authedRequest(`/api/tasks/${taskData.task.id}/reminders`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ remindAt: dueReminderAt }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    await createReminder(
      authedRequest(`/api/tasks/${taskData.task.id}/reminders`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ remindAt: futureReminderAt }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );

    const sendEmailSpy = vi.spyOn(emailModule, 'sendEmail').mockResolvedValue(undefined);

    const result = await runOnce(now);
    expect(result.processed).toBe(1);
    expect(result.failed).toBe(0);
    expect(sendEmailSpy).toHaveBeenCalledTimes(1);

    const remainingDue = await findDueReminders(now);
    expect(remainingDue).toHaveLength(0);

    // Re-running at the same "now" must not re-deliver the same reminder.
    const secondResult = await runOnce(now);
    expect(secondResult.processed).toBe(0);
  });

  it('leaves a reminder undelivered if sending fails, so it is retried', async () => {
    const { accessToken, listId } = await registerUser('carol@example.com');
    const taskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Submit report' }),
      }),
    );
    const { data: taskData } = await taskRes.json();

    const now = new Date('2026-07-02T09:00:00.000Z');
    await createReminder(
      authedRequest(`/api/tasks/${taskData.task.id}/reminders`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ remindAt: now.toISOString() }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );

    vi.spyOn(emailModule, 'sendEmail').mockRejectedValue(new Error('SMTP down'));

    const result = await runOnce(now);
    expect(result.processed).toBe(0);
    expect(result.failed).toBe(1);

    const stillDue = await findDueReminders(now);
    expect(stillDue).toHaveLength(1);
  });

  it('markReminderDelivered is idempotent', async () => {
    const { accessToken, listId } = await registerUser('dave@example.com');
    const taskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Task' }),
      }),
    );
    const { data: taskData } = await taskRes.json();

    const remindAtRes = await createReminder(
      authedRequest(`/api/tasks/${taskData.task.id}/reminders`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ remindAt: new Date().toISOString() }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    const { data: reminderData } = await remindAtRes.json();

    await markReminderDelivered(reminderData.reminder.id);
    await expect(markReminderDelivered(reminderData.reminder.id)).resolves.not.toThrow();
  });
});
