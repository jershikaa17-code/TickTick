'use client';

import { PRIORITY_LABELS, PRIORITY_ORDER } from './priority';
import type { Task } from '@/lib/repositories/taskRepository';

export type SortBy = 'sort_order' | 'due_date' | 'priority' | 'created_at' | 'title';

interface TaskFilterBarProps {
  priority: Task['priority'] | '';
  onPriorityChange: (value: Task['priority'] | '') => void;
  sortBy: SortBy;
  sortDir: 'asc' | 'desc';
  onSortChange: (sortBy: SortBy, sortDir: 'asc' | 'desc') => void;
}

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: 'sort_order', label: 'Manual order' },
  { value: 'due_date', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'created_at', label: 'Date created' },
  { value: 'title', label: 'Title' },
];

export function TaskFilterBar({
  priority,
  onPriorityChange,
  sortBy,
  sortDir,
  onSortChange,
}: TaskFilterBarProps) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
      <select
        value={priority}
        onChange={(e) => onPriorityChange(e.target.value as Task['priority'] | '')}
        className="rounded-md border px-2 py-1"
        style={{ borderColor: 'var(--border)' }}
        aria-label="Filter by priority"
      >
        <option value="">All priorities</option>
        {PRIORITY_ORDER.map((p) => (
          <option key={p} value={p}>
            {PRIORITY_LABELS[p]}
          </option>
        ))}
      </select>

      <select
        value={sortBy}
        onChange={(e) => onSortChange(e.target.value as SortBy, sortDir)}
        className="rounded-md border px-2 py-1"
        style={{ borderColor: 'var(--border)' }}
        aria-label="Sort by"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={() => onSortChange(sortBy, sortDir === 'asc' ? 'desc' : 'asc')}
        className="rounded-md border px-2 py-1"
        style={{ borderColor: 'var(--border)' }}
        aria-label="Toggle sort direction"
      >
        {sortDir === 'asc' ? '↑ Asc' : '↓ Desc'}
      </button>
    </div>
  );
}
