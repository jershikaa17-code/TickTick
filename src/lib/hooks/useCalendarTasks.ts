'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import type { Task } from '@/lib/repositories/taskRepository';

export function useCalendarTasks(start: Date, end: Date) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const refetch = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ start: start.toISOString(), end: end.toISOString() });
      const data = await apiFetch<{ tasks: Task[] }>(`/api/calendar?${params}`);
      setTasks(data.tasks);
    } finally {
      setLoading(false);
    }
  }, [start, end]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on range change
    refetch();
  }, [refetch]);

  async function reschedule(
    taskId: string,
    scheduledStart: Date,
    scheduledEnd: Date,
    isAllDay: boolean,
  ) {
    const previousTasks = tasks;
    setTasks((current) =>
      current.map((t) =>
        t.id === taskId
          ? { ...t, scheduled_start: scheduledStart, scheduled_end: scheduledEnd, is_all_day: isAllDay }
          : t,
      ),
    );

    try {
      const { task } = await apiFetch<{ task: Task }>(`/api/tasks/${taskId}/schedule`, {
        method: 'PATCH',
        body: JSON.stringify({
          scheduledStart: scheduledStart.toISOString(),
          scheduledEnd: scheduledEnd.toISOString(),
          isAllDay,
        }),
      });
      setTasks((current) => current.map((t) => (t.id === taskId ? task : t)));
    } catch (err) {
      setTasks(previousTasks);
      throw err;
    }
  }

  return { tasks, loading, refetch, reschedule };
}
