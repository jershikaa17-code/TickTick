import { withErrorHandling, noContent } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { findTaskById } from '@/lib/repositories/taskRepository';
import { findAttachmentById, deleteAttachment } from '@/lib/repositories/attachmentRepository';
import { deleteFileByKey } from '@/lib/storage';

interface RouteParams {
  params: Promise<{ id: string; attachmentId: string }>;
}

export const DELETE = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id, attachmentId } = await ctx!.params;

  const task = await findTaskById(user.id, id);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const attachment = await findAttachmentById(id, attachmentId);
  if (!attachment) {
    throw new NotFoundError('Attachment not found');
  }

  await deleteAttachment(id, attachmentId);
  await deleteFileByKey(attachment.storage_key);

  return noContent();
});
