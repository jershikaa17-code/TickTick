import { withErrorHandling, ok } from '@/lib/api/response';
import { ValidationError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { createListSchema } from '@/lib/validation/list';
import { createList, findListById, listListsForUser } from '@/lib/repositories/listRepository';

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const lists = await listListsForUser(user.id);
  return ok({ lists });
});

export const POST = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const body = createListSchema.parse(await req.json());

  if (body.parentListId) {
    const parent = await findListById(user.id, body.parentListId);
    if (!parent || !parent.is_folder) {
      throw new ValidationError('Parent must be an existing folder');
    }
  }

  const list = await createList({
    userId: user.id,
    name: body.name,
    color: body.color,
    parentListId: body.parentListId,
    isFolder: body.isFolder,
  });
  return ok({ list }, 201);
});
