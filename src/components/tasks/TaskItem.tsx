'use client';

import type { Task } from '@/lib/repositories/taskRepository';
import { PRIORITY_COLORS } from './priority';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (task: Task) => void;
  onSelect: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskItem({ task, onToggleComplete, onSelect, onDelete }: TaskItemProps) {
  const isCompleted = task.status === 'completed';

  return (
    <div
      className="group flex items-center gap-3 rounded-md border px-3 py-2"
      style={{ borderColor: 'var(--border)' }}
    >
      <button
        type="button"
        aria-label={isCompleted ? 'Mark as active' : 'Mark as complete'}
        onClick={() => onToggleComplete(task)}
        className="h-4 w-4 shrink-0 rounded-full border-2"
        style={{
          borderColor: PRIORITY_COLORS[task.priority],
          background: isCompleted ? PRIORITY_COLORS[task.priority] : 'transparent',
        }}
      />

      <button
        type="button"
        onClick={() => onSelect(task)}
        className="flex-1 truncate text-left text-sm"
        style={{
          textDecoration: isCompleted ? 'line-through' : 'none',
          color: isCompleted ? 'var(--foreground-muted)' : 'var(--foreground)',
        }}
      >
        {task.title}
      </button>

      {!!task.subtask_count && (
        <span className="shrink-0 text-xs" style={{ color: 'var(--foreground-muted)' }}>
          {task.completed_subtask_count}/{task.subtask_count}
        </span>
      )}

      {task.recurrence_rule && (
        <span className="shrink-0 text-xs" style={{ color: 'var(--foreground-muted)' }} title={task.recurrence_rule}>
          🔁
        </span>
      )}

      {task.due_date && (
        <span className="shrink-0 text-xs" style={{ color: 'var(--foreground-muted)' }}>
          {new Date(task.due_date).toLocaleDateString()}
        </span>
      )}

      <button
        type="button"
        aria-label="Delete task"
        onClick={() => onDelete(task)}
        className="shrink-0 text-xs opacity-0 group-hover:opacity-100"
        style={{ color: 'var(--color-danger)' }}
      >
        Delete
      </button>
    </div>
  );
}
