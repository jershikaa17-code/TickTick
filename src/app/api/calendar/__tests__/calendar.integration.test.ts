import { beforeEach, describe, expect, it } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as createTask } from '@/app/api/tasks/route';
import { PATCH as scheduleTask } from '@/app/api/tasks/[id]/schedule/route';
import { GET as calendarRange } from '../route';
import { GET as exportIcs } from '../export.ics/route';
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

describe('PATCH /api/tasks/:id/schedule', () => {
  it('schedules a task and syncs its due_date', async () => {
    const { accessToken, listId } = await registerUser('alice@example.com');
    const createRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Standup' }),
      }),
    );
    const { data } = await createRes.json();

    const scheduleRes = await scheduleTask(
      authedRequest(`/api/tasks/${data.task.id}/schedule`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({
          scheduledStart: '2026-06-10T09:00:00.000Z',
          scheduledEnd: '2026-06-10T09:30:00.000Z',
          isAllDay: false,
        }),
      }),
      { params: Promise.resolve({ id: data.task.id }) },
    );
    expect(scheduleRes.status).toBe(200);
    const scheduled = await scheduleRes.json();
    expect(scheduled.data.task.scheduled_start).toBe('2026-06-10T09:00:00.000Z');
    expect(scheduled.data.task.due_date).toBe('2026-06-10T09:00:00.000Z');
  });

  it('rejects an end time before the start time', async () => {
    const { accessToken, listId } = await registerUser('bob@example.com');
    const createRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Task' }),
      }),
    );
    const { data } = await createRes.json();

    const res = await scheduleTask(
      authedRequest(`/api/tasks/${data.task.id}/schedule`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({
          scheduledStart: '2026-06-10T10:00:00.000Z',
          scheduledEnd: '2026-06-10T09:00:00.000Z',
        }),
      }),
      { params: Promise.resolve({ id: data.task.id }) },
    );
    expect(res.status).toBe(422);
  });
});

describe('GET /api/calendar range query', () => {
  it('returns only tasks overlapping the requested window', async () => {
    const { accessToken, listId } = await registerUser('carol@example.com');

    async function makeScheduled(title: string, start: string) {
      const createRes = await createTask(
        authedRequest('/api/tasks', accessToken, {
          method: 'POST',
          body: JSON.stringify({ listId, title }),
        }),
      );
      const { data } = await createRes.json();
      await scheduleTask(
        authedRequest(`/api/tasks/${data.task.id}/schedule`, accessToken, {
          method: 'PATCH',
          body: JSON.stringify({ scheduledStart: start, scheduledEnd: start, isAllDay: false }),
        }),
        { params: Promise.resolve({ id: data.task.id }) },
      );
    }

    await makeScheduled('In range', '2026-06-15T12:00:00.000Z');
    await makeScheduled('Before range', '2026-06-01T12:00:00.000Z');
    await makeScheduled('After range', '2026-07-01T12:00:00.000Z');
    // Exactly at the exclusive end boundary — must NOT be included.
    await makeScheduled('At end boundary', '2026-07-01T00:00:00.000Z');

    const params = new URLSearchParams({
      start: '2026-06-10T00:00:00.000Z',
      end: '2026-07-01T00:00:00.000Z',
    });
    const res = await calendarRange(authedRequest(`/api/calendar?${params}`, accessToken));
    const body = await res.json();

    expect(body.data.tasks).toHaveLength(1);
    expect(body.data.tasks[0].title).toBe('In range');
  });

  it('includes an all-day task matched by due_date', async () => {
    const { accessToken, listId } = await registerUser('dave@example.com');
    const createRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'All day event' }),
      }),
    );
    const { data } = await createRes.json();
    await scheduleTask(
      authedRequest(`/api/tasks/${data.task.id}/schedule`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({
          scheduledStart: '2026-06-15T00:00:00.000Z',
          scheduledEnd: '2026-06-15T00:00:00.000Z',
          isAllDay: true,
        }),
      }),
      { params: Promise.resolve({ id: data.task.id }) },
    );

    const params = new URLSearchParams({
      start: '2026-06-01T00:00:00.000Z',
      end: '2026-06-30T00:00:00.000Z',
    });
    const res = await calendarRange(authedRequest(`/api/calendar?${params}`, accessToken));
    const body = await res.json();
    expect(body.data.tasks).toHaveLength(1);
    expect(body.data.tasks[0].is_all_day).toBe(true);
  });
});

describe('GET /api/calendar/export.ics', () => {
  it('returns a valid ICS feed containing scheduled tasks', async () => {
    const { accessToken, listId } = await registerUser('erin@example.com');
    const createRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Export me' }),
      }),
    );
    const { data } = await createRes.json();
    await scheduleTask(
      authedRequest(`/api/tasks/${data.task.id}/schedule`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({
          scheduledStart: '2026-06-15T09:00:00.000Z',
          scheduledEnd: '2026-06-15T10:00:00.000Z',
          isAllDay: false,
        }),
      }),
      { params: Promise.resolve({ id: data.task.id }) },
    );

    const res = await exportIcs(authedRequest('/api/calendar/export.ics', accessToken));
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/calendar');

    const text = await res.text();
    expect(text).toContain('BEGIN:VCALENDAR');
    expect(text).toContain('END:VCALENDAR');
    expect(text).toContain('SUMMARY:Export me');
    expect(text).toContain('DTSTART:20260615T090000Z');
  });
});
