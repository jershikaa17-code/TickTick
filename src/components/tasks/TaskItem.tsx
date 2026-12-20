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
  const priorityColor = PRIORITY_COLORS[task.priority];
  const hasPriority = task.priority !== 'none';

  return (
    <div
      className="group flex items-center gap-2.5 rounded-md px-2 py-2 hover:bg-[var(--surface-hover)]"
    >
      <button
        type="button"
        aria-label={isCompleted ? 'Mark as active' : 'Mark as complete'}
        onClick={() => onToggleComplete(task)}
        className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border-2 text-[11px] leading-none text-white"
        style={{
          borderColor: hasPriority ? priorityColor : 'var(--foreground-muted)',
          background: isCompleted ? priorityColor : 'transparent',
        }}
      >
        {isCompleted ? '✓' : ''}
      </button>

      <button
        type="button"
        onClick={() => onSelect(task)}
        className="flex-1 truncate text-left text-[13px]"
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
        <span
          className="shrink-0 text-xs"
          style={{ color: 'var(--foreground-muted)' }}
          title={task.recurrence_rule}
        >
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
