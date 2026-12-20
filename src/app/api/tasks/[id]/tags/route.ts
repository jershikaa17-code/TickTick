import { withErrorHandling, ok } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { attachTagSchema } from '@/lib/validation/tag';
import { findTaskById } from '@/lib/repositories/taskRepository';
import { findTagById, attachTagToTask, listTagsForTask } from '@/lib/repositories/tagRepository';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export const GET = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;

  const task = await findTaskById(user.id, id);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const tags = await listTagsForTask(id);
  return ok({ tags });
});

export const POST = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;
  const body = attachTagSchema.parse(await req.json());

  const task = await findTaskById(user.id, id);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const tag = await findTagById(user.id, body.tagId);
  if (!tag) {
    throw new NotFoundError('Tag not found');
  }

  await attachTagToTask(id, body.tagId);
  const tags = await listTagsForTask(id);
  return ok({ tags }, 201);
});
