'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import type { Reminder } from '@/lib/repositories/reminderRepository';

export function useReminders(taskId: string) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    const data = await apiFetch<{ reminders: Reminder[] }>(`/api/tasks/${taskId}/reminders`);
    setReminders(data.reminders);
  }, [taskId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    refetch().finally(() => setLoading(false));
  }, [refetch]);

  async function addReminder(remindAt: string) {
    const { reminder } = await apiFetch<{ reminder: Reminder }>(`/api/tasks/${taskId}/reminders`, {
      method: 'POST',
      body: JSON.stringify({ remindAt }),
    });
    setReminders((current) => [...current, reminder]);
  }

  async function removeReminder(reminderId: string) {
    await apiFetch(`/api/tasks/${taskId}/reminders/${reminderId}`, { method: 'DELETE' });
    setReminders((current) => current.filter((r) => r.id !== reminderId));
  }

  return { reminders, loading, addReminder, removeReminder };
}
