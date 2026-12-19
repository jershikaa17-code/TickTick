import type { Task } from '@/lib/repositories/taskRepository';

export const PRIORITY_LABELS: Record<Task['priority'], string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  none: 'None',
};

export const PRIORITY_COLORS: Record<Task['priority'], string> = {
  high: 'var(--color-priority-high)',
  medium: 'var(--color-priority-medium)',
  low: 'var(--color-priority-low)',
  none: 'var(--color-priority-none)',
};

export const PRIORITY_ORDER: Task['priority'][] = ['high', 'medium', 'low', 'none'];
