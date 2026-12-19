import { withErrorHandling, ok } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { createTaskSchema, listTasksQuerySchema } from '@/lib/validation/task';
import { createTask, listTasks } from '@/lib/repositories/taskRepository';
import { findListById } from '@/lib/repositories/listRepository';

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);

  const url = new URL(req.url);
  const query = listTasksQuerySchema.parse(Object.fromEntries(url.searchParams));

  const { tasks, total } = await listTasks(user.id, query);
  return ok({
    tasks,
    pagination: { page: query.page, pageSize: query.pageSize, total },
  });
});

export const POST = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const body = createTaskSchema.parse(await req.json());

  const list = await findListById(user.id, body.listId);
  if (!list) {
    throw new NotFoundError('List not found');
  }

  const task = await createTask(user.id, body);
  return ok({ task }, 201);
});
