'use client';

import { useMemo, useState } from 'react';
import type { Task } from '@/lib/repositories/taskRepository';
import { buildWeekDays } from '@/lib/calendarDays';
import { useCalendarTasks } from '@/lib/hooks/useCalendarTasks';
import { useCalendarSettings } from '@/lib/hooks/useCalendarSettings';
import { MonthView } from './MonthView';
import { TimeGridView } from './TimeGridView';
import { TaskDetailPanel } from '@/components/tasks/TaskDetailPanel';
import { patchTask } from '@/lib/taskActions';
import { ViewHeader } from '@/components/layout/ViewHeader';
import { IconSettings, IconChevronRight } from '@/components/icons';

type ViewMode = 'month' | 'week' | 'day';

function monthLabel(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString([], { month: 'long', year: 'numeric' });
}

export function CalendarView() {
  const [view, setView] = useState<ViewMode>('month');
  const [cursor, setCursor] = useState(new Date());
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const { settings, update: updateSettings } = useCalendarSettings();

  const range = useMemo(() => {
    if (view === 'month') {
      const start = new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1);
      const end = new Date(cursor.getFullYear(), cursor.getMonth() + 2, 1);
      return { start, end };
    }
    const days = view === 'week' ? buildWeekDays(cursor, settings.weekStartsOn) : [cursor];
    const start = days[0];
    const end = new Date(days[days.length - 1]);
    end.setDate(end.getDate() + 1);
    return { start, end };
  }, [view, cursor, settings.weekStartsOn]);

  const { tasks, reschedule, refetch } = useCalendarTasks(range.start, range.end);
  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  function goToday() {
    setCursor(new Date());
  }

  function goPrev() {
    setCursor((c) => {
      const next = new Date(c);
      if (view === 'month') next.setMonth(next.getMonth() - 1);
      else if (view === 'week') next.setDate(next.getDate() - 7);
      else next.setDate(next.getDate() - 1);
      return next;
    });
  }

  function goNext() {
    setCursor((c) => {
      const next = new Date(c);
      if (view === 'month') next.setMonth(next.getMonth() + 1);
      else if (view === 'week') next.setDate(next.getDate() + 7);
      else next.setDate(next.getDate() + 1);
      return next;
    });
  }

  async function handleDropOnDay(taskId: string, day: Date) {
    const target = new Date(day);
    target.setHours(9, 0, 0, 0);
    const end = new Date(target.getTime() + 30 * 60_000);
    await reschedule(taskId, target, end, false);
  }

  async function handleDropOnSlot(taskId: string, day: Date, hour: number) {
    const target = new Date(day);
    target.setHours(hour, 0, 0, 0);
    const end = new Date(target.getTime() + 60 * 60_000);
    await reschedule(taskId, target, end, false);
  }

  function handleSelectTask(task: Task) {
    setSelectedTaskId(task.id);
  }

  return (
    <div className="flex h-full">
      <div className="flex min-w-0 flex-1 flex-col">
        <ViewHeader
          title={view === 'month' ? monthLabel(cursor.getFullYear(), cursor.getMonth()) : cursor.toLocaleDateString()}
          actions={
            <div className="flex items-center gap-2 text-sm">
              <a
                href="/api/calendar/export.ics"
                className="rounded-md px-2 py-1 text-xs"
                style={{ background: 'var(--surface)', color: 'var(--foreground-muted)' }}
                title="Subscribe / export as ICS"
              >
                Export
              </a>
              <button
                type="button"
                onClick={() => setShowSettings((s) => !s)}
                aria-label="Calendar settings"
                className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-[var(--surface-hover)]"
                style={{ color: 'var(--foreground-muted)' }}
              >
                <IconSettings size={16} />
              </button>
              <button
                type="button"
                onClick={goPrev}
                className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-[var(--surface-hover)]"
                aria-label="Previous"
                style={{ color: 'var(--foreground-muted)' }}
              >
                <IconChevronRight size={15} style={{ transform: 'rotate(180deg)' }} />
              </button>
              <button
                type="button"
                onClick={goToday}
                className="rounded-md px-2 py-1 text-xs"
                style={{ background: 'var(--surface)' }}
              >
                Today
              </button>
              <button
                type="button"
                onClick={goNext}
                className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-[var(--surface-hover)]"
                aria-label="Next"
                style={{ color: 'var(--foreground-muted)' }}
              >
                <IconChevronRight size={15} />
              </button>

              {(['month', 'week', 'day'] as ViewMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setView(mode)}
                  className="rounded-md px-2 py-1 text-xs capitalize"
                  style={{
                    background: view === mode ? 'var(--color-brand)' : 'var(--surface)',
                    color: view === mode ? '#ffffff' : 'var(--foreground)',
                  }}
                >
                  {mode}
                </button>
              ))}
            </div>
          }
        />

        {showSettings && (
          <div
            className="mb-2 flex items-center gap-4 rounded-md p-2 text-xs"
            style={{ background: 'var(--surface)' }}
          >
            <label className="flex items-center gap-1.5">
              Start of week
              <select
                value={settings.weekStartsOn}
                onChange={(e) => updateSettings({ weekStartsOn: Number(e.target.value) as 0 | 1 })}
                className="rounded px-1 py-0.5"
              >
                <option value={0}>Sunday</option>
                <option value={1}>Monday</option>
              </select>
            </label>
            <label className="flex items-center gap-1.5">
              Working hours
              <input
                type="number"
                min={0}
                max={23}
                value={settings.workingHoursStart}
                onChange={(e) => updateSettings({ workingHoursStart: Number(e.target.value) })}
                className="w-12 rounded px-1 py-0.5"
              />
              to
              <input
                type="number"
                min={1}
                max={24}
                value={settings.workingHoursEnd}
                onChange={(e) => updateSettings({ workingHoursEnd: Number(e.target.value) })}
                className="w-12 rounded px-1 py-0.5"
              />
            </label>
          </div>
        )}

        <div className="flex-1 overflow-hidden">
          {view === 'month' ? (
            <MonthView
              year={cursor.getFullYear()}
              month={cursor.getMonth()}
              weekStartsOn={settings.weekStartsOn}
              tasks={tasks}
              onSelectTask={handleSelectTask}
              onDropOnDay={handleDropOnDay}
            />
          ) : (
            <TimeGridView
              days={view === 'week' ? buildWeekDays(cursor, settings.weekStartsOn) : [cursor]}
              tasks={tasks}
              workingHours={{ start: settings.workingHoursStart, end: settings.workingHoursEnd }}
              onSelectTask={handleSelectTask}
              onDropOnSlot={handleDropOnSlot}
            />
          )}
        </div>
      </div>

      {selectedTask && (
        <TaskDetailPanel
          key={selectedTask.id}
          task={selectedTask}
          onClose={() => setSelectedTaskId(null)}
          onSave={async (taskId, input) => {
            await patchTask(taskId, input);
            await refetch();
          }}
          onSubtasksChanged={refetch}
        />
      )}
    </div>
  );
}
