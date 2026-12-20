import { withErrorHandling, ok, noContent } from '@/lib/api/response';
import { NotFoundError, ValidationError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { updateListSchema } from '@/lib/validation/list';
import { findListById, updateList, deleteList } from '@/lib/repositories/listRepository';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export const PATCH = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;
  const body = updateListSchema.parse(await req.json());

  if (body.parentListId) {
    if (body.parentListId === id) {
      throw new ValidationError('A list cannot be its own parent');
    }
    const parent = await findListById(user.id, body.parentListId);
    if (!parent || !parent.is_folder) {
      throw new ValidationError('Parent must be an existing folder');
    }
  }

  const list = await updateList(user.id, id, body);
  if (!list) {
    throw new NotFoundError('List not found');
  }

  return ok({ list });
});

export const DELETE = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;

  const deleted = await deleteList(user.id, id);
  if (!deleted) {
    throw new NotFoundError('List not found');
  }

  return noContent();
});
