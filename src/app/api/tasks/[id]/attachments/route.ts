import { withErrorHandling, ok } from '@/lib/api/response';
import { NotFoundError, ValidationError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { findTaskById } from '@/lib/repositories/taskRepository';
import { createAttachment, listAttachmentsForTask } from '@/lib/repositories/attachmentRepository';
import { saveFile } from '@/lib/storage';

const MAX_ATTACHMENT_SIZE_BYTES = 10 * 1024 * 1024;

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

  const attachments = await listAttachmentsForTask(id);
  return ok({ attachments });
});

export const POST = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;

  const task = await findTaskById(user.id, id);
  if (!task) {
    throw new NotFoundError('Task not found');
  }

  const formData = await req.formData();
  const file = formData.get('file');

  if (!(file instanceof File)) {
    throw new ValidationError('A file is required');
  }
  if (file.size === 0) {
    throw new ValidationError('File is empty');
  }
  if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
    throw new ValidationError(
      `File exceeds the ${MAX_ATTACHMENT_SIZE_BYTES / (1024 * 1024)}MB limit`,
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const { storageKey } = await saveFile(buffer, file.name);

  const attachment = await createAttachment({
    taskId: id,
    userId: user.id,
    filename: file.name,
    storageKey,
    contentType: file.type || 'application/octet-stream',
    sizeBytes: file.size,
  });

  return ok({ attachment }, 201);
});
