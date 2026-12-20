import { withErrorHandling, ok } from '@/lib/api/response';
import { ConflictError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { createTagSchema } from '@/lib/validation/tag';
import { createTag, listTagsForUser } from '@/lib/repositories/tagRepository';

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const tags = await listTagsForUser(user.id);
  return ok({ tags });
});

export const POST = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const body = createTagSchema.parse(await req.json());

  try {
    const tag = await createTag({ userId: user.id, name: body.name, color: body.color });
    return ok({ tag }, 201);
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === '23505') {
      throw new ConflictError('A tag with this name already exists');
    }
    throw error;
  }
});
