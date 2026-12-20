'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import type { Tag } from '@/lib/repositories/tagRepository';

export function useTags() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    const data = await apiFetch<{ tags: Tag[] }>('/api/tags');
    setTags(data.tags);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    refetch().finally(() => setLoading(false));
  }, [refetch]);

  async function createTag(name: string, color?: string) {
    const { tag } = await apiFetch<{ tag: Tag }>('/api/tags', {
      method: 'POST',
      body: JSON.stringify({ name, color }),
    });
    setTags((current) => [...current, tag].sort((a, b) => a.name.localeCompare(b.name)));
    return tag;
  }

  return { tags, loading, refetch, createTag };
}
