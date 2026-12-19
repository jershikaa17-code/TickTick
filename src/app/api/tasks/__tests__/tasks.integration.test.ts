import { beforeEach, describe, expect, it } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { GET as listTasks, POST as createTask } from '../route';
import { GET as getTask, PATCH as patchTask, DELETE as deleteTask } from '../[id]/route';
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

  return { accessToken, userId: body.data.user.id as string, listId: listResult.rows[0].id };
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

describe('POST /api/tasks', () => {
  it('creates a task scoped to the authenticated user', async () => {
    const { accessToken, listId } = await registerUser('alice@example.com');

    const res = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Buy milk' }),
      }),
    );

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.data.task.title).toBe('Buy milk');
    expect(body.data.task.status).toBe('active');
    expect(body.data.task.priority).toBe('none');
  });

  it('rejects creating a task in a list owned by another user', async () => {
    const { listId } = await registerUser('bob@example.com');
    const { accessToken: eveToken } = await registerUser('eve@example.com');

    const res = await createTask(
      authedRequest('/api/tasks', eveToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Not yours' }),
      }),
    );

    expect(res.status).toBe(404);
  });
});

describe('GET /api/tasks/:id and ownership', () => {
  it('a user cannot read another user\'s task', async () => {
    const { accessToken: aliceToken, listId } = await registerUser('carol@example.com');
    const createRes = await createTask(
      authedRequest('/api/tasks', aliceToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Private task' }),
      }),
    );
    const { data } = await createRes.json();

    const { accessToken: maloryToken } = await registerUser('malory@example.com');
    const res = await getTask(authedRequest(`/api/tasks/${data.task.id}`, maloryToken), {
      params: Promise.resolve({ id: data.task.id }),
    });

    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/tasks/:id', () => {
  it('updates fields and cannot be exploited to change another user\'s task', async () => {
    const { accessToken, listId } = await registerUser('dave@example.com');
    const createRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Original title' }),
      }),
    );
    const { data } = await createRes.json();

    const patchRes = await patchTask(
      authedRequest(`/api/tasks/${data.task.id}`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed', priority: 'high' }),
      }),
      { params: Promise.resolve({ id: data.task.id }) },
    );

    expect(patchRes.status).toBe(200);
    const patched = await patchRes.json();
    expect(patched.data.task.status).toBe('completed');
    expect(patched.data.task.completed_at).toBeTruthy();

    const { accessToken: eveToken } = await registerUser('erin2@example.com');
    const forbiddenRes = await patchTask(
      authedRequest(`/api/tasks/${data.task.id}`, eveToken, {
        method: 'PATCH',
        body: JSON.stringify({ title: 'Hijacked' }),
      }),
      { params: Promise.resolve({ id: data.task.id }) },
    );
    expect(forbiddenRes.status).toBe(404);
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('deletes a task owned by the user', async () => {
    const { accessToken, listId } = await registerUser('frank@example.com');
    const createRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'To delete' }),
      }),
    );
    const { data } = await createRes.json();

    const deleteRes = await deleteTask(authedRequest(`/api/tasks/${data.task.id}`, accessToken), {
      params: Promise.resolve({ id: data.task.id }),
    });
    expect(deleteRes.status).toBe(204);

    const getRes = await getTask(authedRequest(`/api/tasks/${data.task.id}`, accessToken), {
      params: Promise.resolve({ id: data.task.id }),
    });
    expect(getRes.status).toBe(404);
  });
});

describe('GET /api/tasks search and filtering', () => {
  it('filters by status, priority and search text', async () => {
    const { accessToken, listId } = await registerUser('grace@example.com');

    async function makeTask(title: string, priority: string, status?: string) {
      const res = await createTask(
        authedRequest('/api/tasks', accessToken, {
          method: 'POST',
          body: JSON.stringify({ listId, title, priority }),
        }),
      );
      const { data } = await res.json();
      if (status === 'completed') {
        await patchTask(
          authedRequest(`/api/tasks/${data.task.id}`, accessToken, {
            method: 'PATCH',
            body: JSON.stringify({ status: 'completed' }),
          }),
          { params: Promise.resolve({ id: data.task.id }) },
        );
      }
    }

    await makeTask('Finish report', 'high');
    await makeTask('Buy groceries', 'low');
    await makeTask('Archived report', 'high', 'completed');

    const highPriorityRes = await listTasks(
      authedRequest('/api/tasks?priority=high', accessToken),
    );
    const highPriorityBody = await highPriorityRes.json();
    expect(highPriorityBody.data.tasks).toHaveLength(2);

    const activeRes = await listTasks(authedRequest('/api/tasks?status=active', accessToken));
    const activeBody = await activeRes.json();
    expect(activeBody.data.tasks).toHaveLength(2);

    const searchRes = await listTasks(
      authedRequest('/api/tasks?search=report', accessToken),
    );
    const searchBody = await searchRes.json();
    expect(searchBody.data.tasks).toHaveLength(2);

    const combinedRes = await listTasks(
      authedRequest('/api/tasks?search=report&status=active&priority=high', accessToken),
    );
    const combinedBody = await combinedRes.json();
    expect(combinedBody.data.tasks).toHaveLength(1);
    expect(combinedBody.data.tasks[0].title).toBe('Finish report');
  });

  it('paginates results', async () => {
    const { accessToken, listId } = await registerUser('heidi2@example.com');

    for (let i = 0; i < 5; i += 1) {
      await createTask(
        authedRequest('/api/tasks', accessToken, {
          method: 'POST',
          body: JSON.stringify({ listId, title: `Task ${i}` }),
        }),
      );
    }

    const res = await listTasks(authedRequest('/api/tasks?pageSize=2&page=1', accessToken));
    const body = await res.json();
    expect(body.data.tasks).toHaveLength(2);
    expect(body.data.pagination.total).toBe(5);
  });
});
