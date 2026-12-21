import { beforeEach, describe, expect, it } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as createTask } from '../route';
import { POST as createAttachment, GET as listAttachments } from '../[id]/attachments/route';
import { DELETE as deleteAttachment } from '../[id]/attachments/[attachmentId]/route';
import { GET as downloadAttachment } from '@/app/api/attachments/[id]/download/route';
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

function authedJsonRequest(path: string, accessToken: string, init?: RequestInit) {
  return new Request(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      cookie: cookieHeader({ access_token: accessToken }),
      ...init?.headers,
    },
  });
}

function authedUploadRequest(path: string, accessToken: string, formData: FormData) {
  return new Request(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { cookie: cookieHeader({ access_token: accessToken }) },
    body: formData,
  });
}

beforeEach(async () => {
  await resetDb();
});

describe('task attachments', () => {
  it('uploads, lists, downloads and deletes an attachment', async () => {
    const { accessToken, listId } = await registerUser('alice@example.com');

    const taskRes = await createTask(
      authedJsonRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Pack for trip' }),
      }),
    );
    const { data: taskData } = await taskRes.json();
    const taskId = taskData.task.id;

    const formData = new FormData();
    formData.set('file', new File(['hello world'], 'notes.txt', { type: 'text/plain' }));

    const uploadRes = await createAttachment(
      authedUploadRequest(`/api/tasks/${taskId}/attachments`, accessToken, formData),
      { params: Promise.resolve({ id: taskId }) },
    );
    expect(uploadRes.status).toBe(201);
    const { data: uploadData } = await uploadRes.json();
    expect(uploadData.attachment.filename).toBe('notes.txt');
    expect(uploadData.attachment.size_bytes).toBe(11);

    const listRes = await listAttachments(
      authedJsonRequest(`/api/tasks/${taskId}/attachments`, accessToken),
      { params: Promise.resolve({ id: taskId }) },
    );
    const { data: listData } = await listRes.json();
    expect(listData.attachments).toHaveLength(1);

    const downloadRes = await downloadAttachment(
      authedJsonRequest(`/api/attachments/${uploadData.attachment.id}/download`, accessToken),
      { params: Promise.resolve({ id: uploadData.attachment.id }) },
    );
    expect(downloadRes.status).toBe(200);
    expect(await downloadRes.text()).toBe('hello world');
    expect(downloadRes.headers.get('Content-Type')).toBe('text/plain');

    const deleteRes = await deleteAttachment(
      authedJsonRequest(`/api/tasks/${taskId}/attachments/${uploadData.attachment.id}`, accessToken, {
        method: 'DELETE',
      }),
      { params: Promise.resolve({ id: taskId, attachmentId: uploadData.attachment.id }) },
    );
    expect(deleteRes.status).toBe(204);

    const listAfterDelete = await listAttachments(
      authedJsonRequest(`/api/tasks/${taskId}/attachments`, accessToken),
      { params: Promise.resolve({ id: taskId }) },
    );
    const { data: listAfterDeleteData } = await listAfterDelete.json();
    expect(listAfterDeleteData.attachments).toHaveLength(0);
  });

  it('rejects an empty file', async () => {
    const { accessToken, listId } = await registerUser('bob@example.com');
    const taskRes = await createTask(
      authedJsonRequest('/api/tasks', accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId, title: 'Task' }),
      }),
    );
    const { data: taskData } = await taskRes.json();

    const formData = new FormData();
    formData.set('file', new File([], 'empty.txt', { type: 'text/plain' }));

    const res = await createAttachment(
      authedUploadRequest(`/api/tasks/${taskData.task.id}/attachments`, accessToken, formData),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    expect(res.status).toBe(422);
  });

  it('returns 404 for an attachment belonging to another user', async () => {
    const alice = await registerUser('carol@example.com');
    const bob = await registerUser('dave@example.com');

    const taskRes = await createTask(
      authedJsonRequest('/api/tasks', alice.accessToken, {
        method: 'POST',
        body: JSON.stringify({ listId: alice.listId, title: 'Private task' }),
      }),
    );
    const { data: taskData } = await taskRes.json();

    const formData = new FormData();
    formData.set('file', new File(['secret'], 'secret.txt', { type: 'text/plain' }));
    const uploadRes = await createAttachment(
      authedUploadRequest(`/api/tasks/${taskData.task.id}/attachments`, alice.accessToken, formData),
      { params: Promise.resolve({ id: taskData.task.id }) },
    );
    const { data: uploadData } = await uploadRes.json();

    const downloadRes = await downloadAttachment(
      authedJsonRequest(`/api/attachments/${uploadData.attachment.id}/download`, bob.accessToken),
      { params: Promise.resolve({ id: uploadData.attachment.id }) },
    );
    expect(downloadRes.status).toBe(404);
  });
});
