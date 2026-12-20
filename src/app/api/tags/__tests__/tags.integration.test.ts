import { beforeEach, describe, expect, it } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as createTask, GET as listTasks } from '@/app/api/tasks/route';
import { POST as createTag } from '../route';
import { DELETE as deleteTag } from '../[id]/route';
import { POST as attachTag, GET as listTaskTags } from '@/app/api/tasks/[id]/tags/route';
import { DELETE as detachTag } from '@/app/api/tasks/[id]/tags/[tagId]/route';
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

describe('tags CRUD and task associations', () => {
  it('creates a tag, attaches it to a task, and filters tasks by it', async () => {
    const { accessToken, listId } = await registerUser('alice@example.com');

    const tagRes = await createTag(
      authedRequest('/api/tags', accessToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'urgent' }),
      }),
    );
    expect(tagRes.status).toBe(201);
    const { data: tagData } = await tagRes.json();

    const taskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Tagged task' }),
      }),
    );
    const { data: taskData } = await taskRes.json();

    const otherTaskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Untagged task' }),
      }),
    );
    expect(otherTaskRes.status).toBe(201);

    const attachRes = await attachTag(
      authedRequest(`/api/tasks/${taskData.task.id}/tags`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ tagId: tagData.tag.id }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    expect(attachRes.status).toBe(201);

    const taskTagsRes = await listTaskTags(
      authedRequest(`/api/tasks/${taskData.task.id}/tags`, accessToken),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    const taskTagsBody = await taskTagsRes.json();
    expect(taskTagsBody.data.tags).toHaveLength(1);
    expect(taskTagsBody.data.tags[0].name).toBe('urgent');

    const filteredRes = await listTasks(authedRequest('/api/tasks?tag=urgent', accessToken));
    const filteredBody = await filteredRes.json();
    expect(filteredBody.data.tasks).toHaveLength(1);
    expect(filteredBody.data.tasks[0].id).toBe(taskData.task.id);

    const detachRes = await detachTag(
      authedRequest(`/api/tasks/${taskData.task.id}/tags/${tagData.tag.id}`, accessToken, {
        method: 'DELETE',
      }),
      { params: Promise.resolve({ id: taskData.task.id, tagId: tagData.tag.id }) },
    );
    expect(detachRes.status).toBe(204);

    const afterDetachRes = await listTasks(authedRequest('/api/tasks?tag=urgent', accessToken));
    const afterDetachBody = await afterDetachRes.json();
    expect(afterDetachBody.data.tasks).toHaveLength(0);
  });

  it('rejects duplicate tag names for the same user', async () => {
    const { accessToken } = await registerUser('bob@example.com');

    await createTag(
      authedRequest('/api/tags', accessToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'home' }),
      }),
    );
    const dupeRes = await createTag(
      authedRequest('/api/tags', accessToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'home' }),
      }),
    );
    expect(dupeRes.status).toBe(409);
  });

  it('deleting a tag removes it but leaves the task intact', async () => {
    const { accessToken, listId } = await registerUser('carol@example.com');

    const tagRes = await createTag(
      authedRequest('/api/tags', accessToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'temp' }),
      }),
    );
    const { data: tagData } = await tagRes.json();

    const taskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Task' }),
      }),
    );
    const { data: taskData } = await taskRes.json();

    await attachTag(
      authedRequest(`/api/tasks/${taskData.task.id}/tags`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ tagId: tagData.tag.id }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );

    const deleteRes = await deleteTag(
      authedRequest(`/api/tags/${tagData.tag.id}`, accessToken, { method: 'DELETE' }),
      { params: Promise.resolve({ id: tagData.tag.id }) },
    );
    expect(deleteRes.status).toBe(204);

    const taskTagsRes = await listTaskTags(
      authedRequest(`/api/tasks/${taskData.task.id}/tags`, accessToken),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    const taskTagsBody = await taskTagsRes.json();
    expect(taskTagsBody.data.tags).toHaveLength(0);
  });
});
