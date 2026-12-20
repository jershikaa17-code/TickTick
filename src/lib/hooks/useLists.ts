'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import type { List } from '@/lib/repositories/listRepository';

export function useLists() {
  const [lists, setLists] = useState<List[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    const data = await apiFetch<{ lists: List[] }>('/api/lists');
    setLists(data.lists);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    refetch().finally(() => setLoading(false));
  }, [refetch]);

  async function createList(name: string, options?: { isFolder?: boolean; parentListId?: string }) {
    const { list } = await apiFetch<{ list: List }>('/api/lists', {
      method: 'POST',
      body: JSON.stringify({ name, ...options }),
    });
    setLists((current) => [...current, list]);
    return list;
  }

  const plainLists = lists.filter((l) => !l.is_folder);

  return {
    lists,
    loading,
    refetch,
    createList,
    defaultListId: plainLists[0]?.id,
  };
}
