'use client';

import { useRef } from 'react';
import { useAttachments } from '@/lib/hooks/useAttachments';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AttachmentList({ taskId }: { taskId: string }) {
  const { attachments, uploading, uploadFile, removeAttachment } = useAttachments(taskId);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await uploadFile(file);
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div>
      <label className="mb-1 block text-xs" style={{ color: 'var(--foreground-muted)' }}>
        Attachments
      </label>

      <div className="space-y-1">
        {attachments.map((attachment) => (
          <div key={attachment.id} className="flex items-center justify-between text-sm">
            <a
              href={`/api/attachments/${attachment.id}/download`}
              className="truncate underline"
              style={{ color: 'var(--color-brand)' }}
            >
              {attachment.filename}
            </a>
            <div className="flex shrink-0 items-center gap-2">
              <span className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
                {formatBytes(attachment.size_bytes)}
              </span>
              <button
                type="button"
                onClick={() => removeAttachment(attachment.id)}
                aria-label="Remove attachment"
                style={{ color: 'var(--color-danger)' }}
                className="text-xs"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      <input
        ref={inputRef}
        type="file"
        onChange={handleFileChange}
        disabled={uploading}
        className="mt-2 w-full text-sm"
      />
      {uploading && (
        <p className="mt-1 text-xs" style={{ color: 'var(--foreground-muted)' }}>
          Uploading…
        </p>
      )}
    </div>
  );
}
