import { withErrorHandling, ok } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import { listListsForUser } from '@/lib/repositories/listRepository';

// Full lists CRUD (create/rename/reorder/delete) lands in Day 4 — this
// read-only endpoint exists so the Day 3 task UI can resolve a default
// list (e.g. "Inbox", created at signup) to add tasks into.
export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const lists = await listListsForUser(user.id);
  return ok({ lists });
});
