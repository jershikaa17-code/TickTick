import { withErrorHandling, noContent } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { deleteTag } from '@/lib/repositories/tagRepository';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export const DELETE = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;

  const deleted = await deleteTag(user.id, id);
  if (!deleted) {
    throw new NotFoundError('Tag not found');
  }

  return noContent();
});
