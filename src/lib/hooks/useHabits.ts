'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import type { Habit, HabitCheckin } from '@/lib/repositories/habitRepository';
import type { CreateHabitInput } from '@/lib/validation/habit';

function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function useHabits(weekDays: Date[]) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [checkins, setCheckins] = useState<HabitCheckin[]>([]);
  const [loading, setLoading] = useState(true);

  const start = toDateKey(weekDays[0]);
  const end = toDateKey(weekDays[weekDays.length - 1]);

  const refetch = useCallback(async () => {
    setLoading(true);
    try {
      const [habitsData, checkinsData] = await Promise.all([
        apiFetch<{ habits: Habit[] }>('/api/habits'),
        apiFetch<{ checkins: HabitCheckin[] }>(`/api/habits/checkins?start=${start}&end=${end}`),
      ]);
      setHabits(habitsData.habits);
      setCheckins(checkinsData.checkins);
    } finally {
      setLoading(false);
    }
  }, [start, end]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on range change
    refetch();
  }, [refetch]);

  const checkinSet = useMemo(
    () => new Set(checkins.map((c) => `${c.habit_id}:${c.checkin_date}`)),
    [checkins],
  );

  function isCheckedIn(habitId: string, date: Date): boolean {
    return checkinSet.has(`${habitId}:${toDateKey(date)}`);
  }

  async function createHabit(input: CreateHabitInput) {
    const { habit } = await apiFetch<{ habit: Habit }>('/api/habits', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setHabits((current) => [...current, habit]);
    return habit;
  }

  async function toggleCheckin(habitId: string, date: Date) {
    const dateKey = toDateKey(date);
    const alreadyChecked = isCheckedIn(habitId, date);
    const key = `${habitId}:${dateKey}`;

    setCheckins((current) =>
      alreadyChecked
        ? current.filter((c) => `${c.habit_id}:${c.checkin_date}` !== key)
        : [...current, { id: key, habit_id: habitId, checkin_date: dateKey, created_at: new Date() }],
    );

    try {
      if (alreadyChecked) {
        await apiFetch(`/api/habits/${habitId}/checkins/${dateKey}`, { method: 'DELETE' });
      } else {
        await apiFetch(`/api/habits/${habitId}/checkins`, {
          method: 'POST',
          body: JSON.stringify({ date: dateKey }),
        });
      }
    } catch (err) {
      await refetch();
      throw err;
    }
  }

  async function deleteHabit(habitId: string) {
    await apiFetch(`/api/habits/${habitId}`, { method: 'DELETE' });
    setHabits((current) => current.filter((h) => h.id !== habitId));
  }

  return { habits, loading, isCheckedIn, toggleCheckin, createHabit, deleteHabit, refetch };
}
