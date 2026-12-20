import { beforeEach, describe, expect, it } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as createTask, GET as listTasks } from '../route';
import { POST as createSubtask, GET as listSubtasks } from '../[id]/subtasks/route';
import { PATCH as patchSubtask, DELETE as deleteSubtask } from '../[id]/subtasks/[subtaskId]/route';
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

describe('subtasks', () => {
  it('creates, completes and reflects progress on the parent task', async () => {
    const { accessToken, listId } = await registerUser('alice@example.com');

    const taskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Plan trip' }),
      }),
    );
    const { data: taskData } = await taskRes.json();

    const sub1Res = await createSubtask(
      authedRequest(`/api/tasks/${taskData.task.id}/subtasks`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ title: 'Book flights' }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    expect(sub1Res.status).toBe(201);
    const { data: sub1Data } = await sub1Res.json();

    await createSubtask(
      authedRequest(`/api/tasks/${taskData.task.id}/subtasks`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ title: 'Book hotel' }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );

    const listRes = await listTasks(authedRequest('/api/tasks', accessToken));
    const listBody = await listRes.json();
    expect(listBody.data.tasks[0].subtask_count).toBe(2);
    expect(listBody.data.tasks[0].completed_subtask_count).toBe(0);

    await patchSubtask(
      authedRequest(`/api/tasks/${taskData.task.id}/subtasks/${sub1Data.subtask.id}`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({ isCompleted: true }),
      }),
      { params: Promise.resolve({ id: taskData.task.id, subtaskId: sub1Data.subtask.id }) },
    );

    const listRes2 = await listTasks(authedRequest('/api/tasks', accessToken));
    const listBody2 = await listRes2.json();
    expect(listBody2.data.tasks[0].completed_subtask_count).toBe(1);

    const deleteRes = await deleteSubtask(
      authedRequest(`/api/tasks/${taskData.task.id}/subtasks/${sub1Data.subtask.id}`, accessToken, {
        method: 'DELETE',
      }),
      { params: Promise.resolve({ id: taskData.task.id, subtaskId: sub1Data.subtask.id }) },
    );
    expect(deleteRes.status).toBe(204);

    const finalList = await listSubtasks(
      authedRequest(`/api/tasks/${taskData.task.id}/subtasks`, accessToken),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    const finalBody = await finalList.json();
    expect(finalBody.data.subtasks).toHaveLength(1);
  });

  it('cascades deleting the parent task to its subtasks', async () => {
    const { accessToken, listId } = await registerUser('bob@example.com');

    const taskRes = await createTask(
      authedRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Temp task' }),
      }),
    );
    const { data: taskData } = await taskRes.json();

    await createSubtask(
      authedRequest(`/api/tasks/${taskData.task.id}/subtasks`, accessToken, {
        method: 'POST',
        body: JSON.stringify({ title: 'Sub' }),
      }),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );

    const countBefore = await pool.query('SELECT COUNT(*) FROM subtasks WHERE task_id = $1', [
      taskData.task.id,
    ]);
    expect(Number(countBefore.rows[0].count)).toBe(1);

    await pool.query('DELETE FROM tasks WHERE id = $1', [taskData.task.id]);

    const countAfter = await pool.query('SELECT COUNT(*) FROM subtasks WHERE task_id = $1', [
      taskData.task.id,
    ]);
    expect(Number(countAfter.rows[0].count)).toBe(0);
  });
});
