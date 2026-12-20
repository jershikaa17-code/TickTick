import { query } from '@/lib/db';

export interface Attachment {
  id: string;
  task_id: string;
  user_id: string;
  filename: string;
  storage_key: string;
  content_type: string;
  size_bytes: number;
  created_at: Date;
}

export async function createAttachment(input: {
  taskId: string;
  userId: string;
  filename: string;
  storageKey: string;
  contentType: string;
  sizeBytes: number;
}): Promise<Attachment> {
  const result = await query<Attachment>(
    `INSERT INTO attachments (task_id, user_id, filename, storage_key, content_type, size_bytes)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [input.taskId, input.userId, input.filename, input.storageKey, input.contentType, input.sizeBytes],
  );
  return result.rows[0];
}

export async function listAttachmentsForTask(taskId: string): Promise<Attachment[]> {
  const result = await query<Attachment>(
    'SELECT * FROM attachments WHERE task_id = $1 ORDER BY created_at',
    [taskId],
  );
  return result.rows;
}

export async function findAttachmentById(
  taskId: string,
  attachmentId: string,
): Promise<Attachment | null> {
  const result = await query<Attachment>(
    'SELECT * FROM attachments WHERE id = $1 AND task_id = $2',
    [attachmentId, taskId],
  );
  return result.rows[0] ?? null;
}

export async function findAttachmentForUser(
  userId: string,
  attachmentId: string,
): Promise<Attachment | null> {
  const result = await query<Attachment>(
    `SELECT a.* FROM attachments a
     JOIN tasks t ON t.id = a.task_id
     WHERE a.id = $1 AND t.user_id = $2`,
    [attachmentId, userId],
  );
  return result.rows[0] ?? null;
}

export async function deleteAttachment(taskId: string, attachmentId: string): Promise<boolean> {
  const result = await query('DELETE FROM attachments WHERE id = $1 AND task_id = $2', [
    attachmentId,
    taskId,
  ]);
  return (result.rowCount ?? 0) > 0;
}
