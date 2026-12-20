import type { Task } from '@/lib/repositories/taskRepository';

export type Quadrant = 'urgent-important' | 'not-urgent-important' | 'urgent-unimportant' | 'not-urgent-unimportant';

export const QUADRANTS: { key: Quadrant; label: string; color: string }[] = [
  { key: 'urgent-important', label: 'Urgent & Important', color: 'var(--color-priority-high)' },
  { key: 'not-urgent-important', label: 'Not Urgent & Important', color: 'var(--color-priority-medium)' },
  { key: 'urgent-unimportant', label: 'Urgent & Unimportant', color: 'var(--color-priority-low)' },
  { key: 'not-urgent-unimportant', label: 'Not Urgent & Unimportant', color: 'var(--color-success)' },
];

function isImportant(task: Task): boolean {
  return task.priority === 'high' || task.priority === 'medium';
}

function isUrgent(task: Task, now: Date): boolean {
  if (!task.due_date) return false;
  return new Date(task.due_date).getTime() <= now.getTime();
}

export function classifyTask(task: Task, now: Date = new Date()): Quadrant {
  const important = isImportant(task);
  const urgent = isUrgent(task, now);

  if (urgent && important) return 'urgent-important';
  if (!urgent && important) return 'not-urgent-important';
  if (urgent && !important) return 'urgent-unimportant';
  return 'not-urgent-unimportant';
}

/** What priority/due-date to apply when a task is dropped into a quadrant. */
export function targetFieldsForQuadrant(quadrant: Quadrant, now: Date = new Date()) {
  const todayIso = now.toISOString();
  switch (quadrant) {
    case 'urgent-important':
      return { priority: 'high' as const, dueDate: todayIso };
    case 'not-urgent-important':
      return { priority: 'high' as const, dueDate: null };
    case 'urgent-unimportant':
      return { priority: 'low' as const, dueDate: todayIso };
    case 'not-urgent-unimportant':
      return { priority: 'none' as const, dueDate: null };
  }
}
