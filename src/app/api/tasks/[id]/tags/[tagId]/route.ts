import { withErrorHandling, noContent } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { findTaskById } from '@/lib/repositories/taskRepository';
import { detachTagFromTask } from '@/lib/repositories/tagRepository';

interface RouteParams {
  params: Promise<{ id: string; tagId: string }>;
}

export const DELETE = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id, tagId } = await ctx!.params;

  const task = await findTaskById(user.id, id);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const detached = await detachTagFromTask(id, tagId);
  if (!detached) {
    throw new NotFoundError('Tag was not attached to this task');
  }

  return noContent();
});
