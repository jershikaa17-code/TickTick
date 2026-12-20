'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import type { TaskStatsOverview, CompletionCurvePoint } from '@/lib/repositories/statsRepository';

interface FocusStats {
  todayCount: number;
  todaySeconds: number;
  totalCount: number;
  totalSeconds: number;
}

export function useStats() {
  const [tasks, setTasks] = useState<TaskStatsOverview | null>(null);
  const [focus, setFocus] = useState<FocusStats | null>(null);
  const [curve, setCurve] = useState<CompletionCurvePoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [overview, curveData] = await Promise.all([
        apiFetch<{ tasks: TaskStatsOverview; focus: FocusStats }>('/api/stats/overview'),
        apiFetch<{ curve: CompletionCurvePoint[] }>('/api/stats/completion-curve?days=14'),
      ]);
      setTasks(overview.tasks);
      setFocus(overview.focus);
      setCurve(curveData.curve);
      setLoading(false);
    }
    load();
  }, []);

  return { tasks, focus, curve, loading };
}
