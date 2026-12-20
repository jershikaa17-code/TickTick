'use client';

import type { Task } from '@/lib/repositories/taskRepository';
import { PRIORITY_COLORS } from '@/components/tasks/priority';

interface CalendarTaskChipProps {
  task: Task;
  onClick: (task: Task) => void;
  draggable?: boolean;
  onDragStart?: (task: Task) => void;
  dense?: boolean;
}

export function CalendarTaskChip({ task, onClick, draggable, onDragStart, dense }: CalendarTaskChipProps) {
  const color = PRIORITY_COLORS[task.priority];
  const time =
    !task.is_all_day && task.scheduled_start
      ? new Date(task.scheduled_start).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
      : null;

  return (
    <button
      type="button"
      draggable={draggable}
      onDragStart={() => onDragStart?.(task)}
      onClick={() => onClick(task)}
      className="block w-full truncate rounded px-1.5 text-left text-[11px]"
      style={{
        background: `color-mix(in srgb, ${color} 18%, transparent)`,
        color: 'var(--foreground)',
        textDecoration: task.status === 'completed' ? 'line-through' : 'none',
        paddingTop: dense ? 1 : 3,
        paddingBottom: dense ? 1 : 3,
      }}
      title={task.title}
    >
      {time && <span style={{ color }}>{time} </span>}
      {task.title}
    </button>
  );
}
