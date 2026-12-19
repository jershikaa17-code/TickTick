'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import type { List } from '@/lib/repositories/listRepository';

export function useLists() {
  const [lists, setLists] = useState<List[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ lists: List[] }>('/api/lists')
      .then((data) => setLists(data.lists))
      .finally(() => setLoading(false));
  }, []);

  return { lists, loading, defaultListId: lists[0]?.id };
}
