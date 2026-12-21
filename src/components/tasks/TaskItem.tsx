'use client';

import type { Task } from '@/lib/repositories/taskRepository';
import { PRIORITY_COLORS } from './priority';
import { IconRepeat, IconTrash } from '@/components/icons';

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
      className="group flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-[var(--surface-hover)]"
      style={{ borderBottom: '1px solid var(--border)' }}
    >
      <button
        type="button"
        aria-label={isCompleted ? 'Mark as active' : 'Mark as complete'}
        onClick={() => onToggleComplete(task)}
        className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[4px] border-[1.6px]"
        style={{
          borderColor: hasPriority ? priorityColor : 'var(--foreground-muted)',
          background: isCompleted ? priorityColor : 'transparent',
        }}
      >
        {isCompleted && (
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
            <path d="M1 4l2.8 2.8L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      <button
        type="button"
        onClick={() => onSelect(task)}
        className="flex-1 truncate text-left text-[13.5px]"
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
        <span style={{ color: 'var(--foreground-muted)' }} title={task.recurrence_rule}>
          <IconRepeat size={13} />
        </span>
      )}

      {task.due_date && (
        <span
          className="shrink-0 text-xs"
          style={{ color: isOverdue(task) && !isCompleted ? 'var(--color-danger)' : 'var(--foreground-muted)' }}
        >
          {new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
        </span>
      )}

      <button
        type="button"
        aria-label="Delete task"
        onClick={() => onDelete(task)}
        className="shrink-0 rounded p-1 opacity-0 hover:bg-[var(--surface-active)] group-hover:opacity-100"
        style={{ color: 'var(--foreground-muted)' }}
      >
        <IconTrash size={14} />
      </button>
    </div>
  );
}

function isOverdue(task: Task) {
  if (!task.due_date) return false;
  return new Date(task.due_date).getTime() < Date.now();
}
