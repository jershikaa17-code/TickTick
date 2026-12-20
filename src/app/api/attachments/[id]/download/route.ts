import { NextResponse } from 'next/server';
import { withErrorHandling } from '@/lib/api/response';
import { NotFoundError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { findAttachmentForUser } from '@/lib/repositories/attachmentRepository';
import { readFileByKey } from '@/lib/storage';

interface RouteParams {
  params: Promise<{ id: string }>;
}

export const GET = withErrorHandling<RouteParams>(async (req, ctx) => {
  const user = await requireAuth(req);
  const { id } = await ctx!.params;

  const attachment = await findAttachmentForUser(user.id, id);
  if (!attachment) {
    throw new NotFoundError('Attachment not found');
  }

  const buffer = await readFileByKey(attachment.storage_key);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      'Content-Type': attachment.content_type,
      'Content-Disposition': `attachment; filename="${encodeURIComponent(attachment.filename)}"`,
      'Content-Length': String(attachment.size_bytes),
    },
  });
});
