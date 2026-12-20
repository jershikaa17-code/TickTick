'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import type { Subtask } from '@/lib/repositories/subtaskRepository';

export function useSubtasks(taskId: string, onChange?: () => void) {
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    const data = await apiFetch<{ subtasks: Subtask[] }>(`/api/tasks/${taskId}/subtasks`);
    setSubtasks(data.subtasks);
  }, [taskId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    refetch().finally(() => setLoading(false));
  }, [refetch]);

  async function addSubtask(title: string) {
    const { subtask } = await apiFetch<{ subtask: Subtask }>(`/api/tasks/${taskId}/subtasks`, {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
    setSubtasks((current) => [...current, subtask]);
    onChange?.();
  }

  async function toggleSubtask(subtask: Subtask) {
    const { subtask: updated } = await apiFetch<{ subtask: Subtask }>(
      `/api/tasks/${taskId}/subtasks/${subtask.id}`,
      { method: 'PATCH', body: JSON.stringify({ isCompleted: !subtask.is_completed }) },
    );
    setSubtasks((current) => current.map((s) => (s.id === updated.id ? updated : s)));
    onChange?.();
  }

  async function removeSubtask(subtaskId: string) {
    await apiFetch(`/api/tasks/${taskId}/subtasks/${subtaskId}`, { method: 'DELETE' });
    setSubtasks((current) => current.filter((s) => s.id !== subtaskId));
    onChange?.();
  }

  return { subtasks, loading, addSubtask, toggleSubtask, removeSubtask };
}
