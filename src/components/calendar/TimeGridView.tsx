'use client';

import { useState } from 'react';
import type { Task } from '@/lib/repositories/taskRepository';
import { isSameDay } from '@/lib/calendarDays';
import { CalendarTaskChip } from './CalendarTaskChip';

interface TimeGridViewProps {
  days: Date[];
  tasks: Task[];
  workingHours: { start: number; end: number };
  onSelectTask: (task: Task) => void;
  onDropOnSlot: (taskId: string, day: Date, hour: number) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const HOUR_HEIGHT = 36;

export function TimeGridView({ days, tasks, workingHours, onSelectTask, onDropOnSlot }: TimeGridViewProps) {
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);

  const allDayTasks = tasks.filter((t) => t.is_all_day);
  const timedTasks = tasks.filter((t) => !t.is_all_day && t.scheduled_start);

  function tasksForDay(day: Date): Task[] {
    return timedTasks.filter((t) => isSameDay(new Date(t.scheduled_start!), day));
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div
        className="grid"
        style={{ gridTemplateColumns: `56px repeat(${days.length}, 1fr)`, borderBottom: '1px solid var(--border)' }}
      >
        <div />
        {days.map((day) => (
          <div key={day.toISOString()} className="py-1.5 text-center text-xs" style={{ color: 'var(--foreground-muted)' }}>
            {day.toLocaleDateString([], { weekday: 'short', day: 'numeric' })}
          </div>
        ))}
      </div>

      {allDayTasks.length > 0 && (
        <div
          className="grid border-b py-1"
          style={{ gridTemplateColumns: `56px repeat(${days.length}, 1fr)`, borderColor: 'var(--border)' }}
        >
          <div className="px-1 text-[10px]" style={{ color: 'var(--foreground-muted)' }}>
            All day
          </div>
          {days.map((day) => (
            <div key={day.toISOString()} className="space-y-0.5 px-0.5">
              {allDayTasks
                .filter((t) => t.due_date && isSameDay(new Date(t.due_date), day))
                .map((task) => (
                  <CalendarTaskChip key={task.id} task={task} onClick={onSelectTask} dense />
                ))}
            </div>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-y-auto">
        <div className="grid" style={{ gridTemplateColumns: `56px repeat(${days.length}, 1fr)` }}>
          <div>
            {HOURS.map((hour) => (
              <div key={hour} style={{ height: HOUR_HEIGHT }} className="pr-2 text-right text-[10px]" >
                <span style={{ color: 'var(--foreground-muted)' }}>
                  {hour === 0 ? '' : `${hour % 12 === 0 ? 12 : hour % 12}${hour < 12 ? 'am' : 'pm'}`}
                </span>
              </div>
            ))}
          </div>

          {days.map((day) => (
            <div key={day.toISOString()} className="relative border-l" style={{ borderColor: 'var(--border)' }}>
              {HOURS.map((hour) => (
                <div
                  key={hour}
                  style={{
                    height: HOUR_HEIGHT,
                    borderBottom: '1px solid var(--border)',
                    background:
                      hour >= workingHours.start && hour < workingHours.end
                        ? 'transparent'
                        : 'var(--surface)',
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggingTaskId) onDropOnSlot(draggingTaskId, day, hour);
                    setDraggingTaskId(null);
                  }}
                />
              ))}

              {tasksForDay(day).map((task) => {
                const start = new Date(task.scheduled_start!);
                const top = (start.getHours() + start.getMinutes() / 60) * HOUR_HEIGHT;
                return (
                  <div
                    key={task.id}
                    className="absolute left-0.5 right-0.5"
                    style={{ top }}
                    draggable
                    onDragStart={() => setDraggingTaskId(task.id)}
                  >
                    <CalendarTaskChip task={task} onClick={onSelectTask} dense />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
