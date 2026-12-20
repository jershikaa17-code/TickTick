'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import type { PomodoroSession } from '@/lib/repositories/pomodoroRepository';

interface FocusStats {
  todayCount: number;
  todaySeconds: number;
  totalCount: number;
  totalSeconds: number;
}

export function usePomodoro() {
  const [stats, setStats] = useState<FocusStats | null>(null);
  const [todaySessions, setTodaySessions] = useState<PomodoroSession[]>([]);
  const [activeSession, setActiveSession] = useState<PomodoroSession | null>(null);

  const refetch = useCallback(async () => {
    const [statsData, sessionsData] = await Promise.all([
      apiFetch<{ stats: FocusStats }>('/api/pomodoro/stats'),
      apiFetch<{ sessions: PomodoroSession[] }>('/api/pomodoro/sessions'),
    ]);
    setStats(statsData.stats);
    setTodaySessions(sessionsData.sessions);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    refetch();
  }, [refetch]);

  async function start(taskId?: string) {
    const { session } = await apiFetch<{ session: PomodoroSession }>('/api/pomodoro/sessions', {
      method: 'POST',
      body: JSON.stringify({ taskId }),
    });
    setActiveSession(session);
    return session;
  }

  async function complete(sessionId: string) {
    const { session } = await apiFetch<{ session: PomodoroSession }>(
      `/api/pomodoro/sessions/${sessionId}/complete`,
      { method: 'POST', body: JSON.stringify({}) },
    );
    setActiveSession(null);
    await refetch();
    return session;
  }

  function discard() {
    setActiveSession(null);
  }

  return { stats, todaySessions, activeSession, start, complete, discard, refetch };
}
