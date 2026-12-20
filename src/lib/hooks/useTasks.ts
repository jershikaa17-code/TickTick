'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import type { Task } from '@/lib/repositories/taskRepository';
import type { CreateTaskInput, UpdateTaskInput } from '@/lib/validation/task';

interface TasksResponse {
  tasks: Task[];
  pagination: { page: number; pageSize: number; total: number };
}

export function useTasks(queryString = '') {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(undefined);
    try {
      const data = await apiFetch<TasksResponse>(`/api/tasks${queryString ? `?${queryString}` : ''}`);
      setTasks(data.tasks);
    } catch {
      setError('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [queryString]);

  useEffect(() => {
    // Data fetch on mount/query change — the setState calls happen inside
    // refetch's async body, not synchronously during this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refetch();
  }, [refetch]);

  async function addTask(input: CreateTaskInput) {
    const previousTasks = tasks;
    const optimisticTask: Task = {
      id: `optimistic-${Date.now()}`,
      user_id: '',
      list_id: input.listId,
      title: input.title,
      description: input.description ?? null,
      status: 'active',
      priority: input.priority ?? 'none',
      due_date: input.dueDate ? new Date(input.dueDate) : null,
      completed_at: null,
      recurrence_rule: input.recurrenceRule ?? null,
      recurrence_parent_id: null,
      scheduled_start: null,
      scheduled_end: null,
      is_all_day: false,
      sort_order: 0,
      created_at: new Date(),
      updated_at: new Date(),
    };
    setTasks((current) => [optimisticTask, ...current]);

    try {
      const { task } = await apiFetch<{ task: Task }>('/api/tasks', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      setTasks((current) => current.map((t) => (t.id === optimisticTask.id ? task : t)));
    } catch (err) {
      setTasks(previousTasks);
      throw err;
    }
  }

  async function updateTaskById(taskId: string, input: UpdateTaskInput) {
    const previousTasks = tasks;
    setTasks((current) =>
      current.map((t) => (t.id === taskId ? { ...t, ...optimisticPatch(input) } : t)),
    );

    try {
      const { task, nextOccurrence } = await apiFetch<{ task: Task; nextOccurrence?: Task }>(
        `/api/tasks/${taskId}`,
        { method: 'PATCH', body: JSON.stringify(input) },
      );
      setTasks((current) => {
        const updated = current.map((t) => (t.id === taskId ? task : t));
        return nextOccurrence ? [nextOccurrence, ...updated] : updated;
      });
    } catch (err) {
      setTasks(previousTasks);
      throw err;
    }
  }

  async function removeTask(taskId: string) {
    const previousTasks = tasks;
    setTasks((current) => current.filter((t) => t.id !== taskId));

    try {
      await apiFetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
    } catch (err) {
      setTasks(previousTasks);
      throw err;
    }
  }

  return { tasks, loading, error, refetch, addTask, updateTask: updateTaskById, removeTask };
}

function optimisticPatch(input: UpdateTaskInput): Partial<Task> {
  const patch: Partial<Task> = {};
  if (input.title !== undefined) patch.title = input.title;
  if (input.status !== undefined) patch.status = input.status;
  if (input.priority !== undefined) patch.priority = input.priority;
  if (input.description !== undefined) patch.description = input.description;
  if (input.dueDate !== undefined) patch.due_date = input.dueDate ? new Date(input.dueDate) : null;
  return patch;
}
