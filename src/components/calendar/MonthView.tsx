'use client';

import { useState } from 'react';
import type { Task } from '@/lib/repositories/taskRepository';
import { buildMonthGrid, isSameDay } from '@/lib/calendarDays';
import { CalendarTaskChip } from './CalendarTaskChip';

const WEEKDAY_LABELS_SUN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface MonthViewProps {
  year: number;
  month: number;
  weekStartsOn: 0 | 1;
  tasks: Task[];
  onSelectTask: (task: Task) => void;
  onDropOnDay: (taskId: string, day: Date) => void;
}

const MAX_CHIPS_PER_DAY = 3;

export function MonthView({ year, month, weekStartsOn, tasks, onSelectTask, onDropOnDay }: MonthViewProps) {
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const days = buildMonthGrid(year, month, weekStartsOn);
  const today = new Date();
  const labels = weekStartsOn === 1 ? [...WEEKDAY_LABELS_SUN.slice(1), WEEKDAY_LABELS_SUN[0]] : WEEKDAY_LABELS_SUN;

  function tasksForDay(day: Date): Task[] {
    return tasks.filter((t) => {
      const d = t.is_all_day ? t.due_date : t.scheduled_start;
      return d && isSameDay(new Date(d), day);
    });
  }

  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-7 text-center text-xs" style={{ color: 'var(--foreground-muted)' }}>
        {labels.map((label) => (
          <div key={label} className="py-1.5">
            {label}
          </div>
        ))}
      </div>

      <div className="grid flex-1 grid-cols-7 grid-rows-6" style={{ borderTop: '1px solid var(--border)' }}>
        {days.map((day) => {
          const dayTasks = tasksForDay(day);
          const isToday = isSameDay(day, today);
          const isCurrentMonth = day.getMonth() === month;

          return (
            <div
              key={day.toISOString()}
              className="flex flex-col gap-0.5 p-1"
              style={{ borderRight: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggingTaskId) onDropOnDay(draggingTaskId, day);
                setDraggingTaskId(null);
              }}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full text-xs"
                style={{
                  color: !isCurrentMonth
                    ? 'var(--foreground-muted)'
                    : isToday
                      ? '#ffffff'
                      : 'var(--foreground)',
                  background: isToday ? 'var(--color-brand)' : 'transparent',
                  opacity: isCurrentMonth ? 1 : 0.4,
                }}
              >
                {day.getDate()}
              </span>

              <div className="space-y-0.5 overflow-hidden">
                {dayTasks.slice(0, MAX_CHIPS_PER_DAY).map((task) => (
                  <CalendarTaskChip
                    key={task.id}
                    task={task}
                    onClick={onSelectTask}
                    draggable
                    onDragStart={(t) => setDraggingTaskId(t.id)}
                    dense
                  />
                ))}
                {dayTasks.length > MAX_CHIPS_PER_DAY && (
                  <p className="px-1.5 text-[11px]" style={{ color: 'var(--foreground-muted)' }}>
                    +{dayTasks.length - MAX_CHIPS_PER_DAY} more
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
