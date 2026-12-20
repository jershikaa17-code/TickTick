'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import type { Attachment } from '@/lib/repositories/attachmentRepository';

export function useAttachments(taskId: string) {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const refetch = useCallback(async () => {
    const data = await apiFetch<{ attachments: Attachment[] }>(`/api/tasks/${taskId}/attachments`);
    setAttachments(data.attachments);
  }, [taskId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    refetch().finally(() => setLoading(false));
  }, [refetch]);

  async function uploadFile(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`/api/tasks/${taskId}/attachments`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.error?.message ?? 'Upload failed');
      }
      setAttachments((current) => [...current, body.data.attachment]);
    } finally {
      setUploading(false);
    }
  }

  async function removeAttachment(attachmentId: string) {
    await apiFetch(`/api/tasks/${taskId}/attachments/${attachmentId}`, { method: 'DELETE' });
    setAttachments((current) => current.filter((a) => a.id !== attachmentId));
  }

  return { attachments, loading, uploading, uploadFile, removeAttachment };
}
