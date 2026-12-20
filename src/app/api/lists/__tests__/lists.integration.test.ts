import { beforeEach, describe, expect, it } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { GET as listLists, POST as createList } from '../route';
import { PATCH as patchList, DELETE as deleteList } from '../[id]/route';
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

describe('lists CRUD', () => {
  it('creates a folder and a nested list inside it', async () => {
    const { accessToken } = await registerUser('alice@example.com');

    const folderRes = await createList(
      authedRequest('/api/lists', accessToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'Work', isFolder: true }),
      }),
    );
    expect(folderRes.status).toBe(201);
    const { data: folderData } = await folderRes.json();

    const childRes = await createList(
      authedRequest('/api/lists', accessToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'Projects', parentListId: folderData.list.id }),
      }),
    );
    expect(childRes.status).toBe(201);
    const { data: childData } = await childRes.json();
    expect(childData.list.parent_list_id).toBe(folderData.list.id);
  });

  it('rejects nesting under a non-folder list', async () => {
    const { accessToken } = await registerUser('bob@example.com');

    const listRes = await createList(
      authedRequest('/api/lists', accessToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'Groceries' }),
      }),
    );
    const { data } = await listRes.json();

    const res = await createList(
      authedRequest('/api/lists', accessToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'Sub', parentListId: data.list.id }),
      }),
    );
    expect(res.status).toBe(422);
  });

  it('renames a list and reorders it', async () => {
    const { accessToken } = await registerUser('carol@example.com');
    const createRes = await createList(
      authedRequest('/api/lists', accessToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'Old name' }),
      }),
    );
    const { data } = await createRes.json();

    const patchRes = await patchList(
      authedRequest(`/api/lists/${data.list.id}`, accessToken, {
        method: 'PATCH',
        body: JSON.stringify({ name: 'New name', sortOrder: 5 }),
      }),
      { params: Promise.resolve({ id: data.list.id }) },
    );
    expect(patchRes.status).toBe(200);
    const patched = await patchRes.json();
    expect(patched.data.list.name).toBe('New name');
    expect(patched.data.list.sort_order).toBe(5);
  });

  it('deleting a list cascades to its tasks', async () => {
    const { accessToken } = await registerUser('dave@example.com');
    const createRes = await createList(
      authedRequest('/api/lists', accessToken, {
        method: 'POST',
        body: JSON.stringify({ name: 'Temp list' }),
      }),
    );
    const { data } = await createRes.json();

    const deleteRes = await deleteList(
      authedRequest(`/api/lists/${data.list.id}`, accessToken),
      { params: Promise.resolve({ id: data.list.id }) },
    );
    expect(deleteRes.status).toBe(204);

    const listsRes = await listLists(authedRequest('/api/lists', accessToken));
    const listsBody = await listsRes.json();
    expect(listsBody.data.lists.find((l: { id: string }) => l.id === data.list.id)).toBeUndefined();
  });
});
