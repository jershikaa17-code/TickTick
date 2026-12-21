'use client';

import { useState } from 'react';
import { buildRollingWeekEndingOn, isSameDay } from '@/lib/calendarDays';
import { useHabits } from '@/lib/hooks/useHabits';
import { computeCurrentStreak } from '@/lib/habitStreak';
import { ViewHeader } from '@/components/layout/ViewHeader';
import { IconClock, IconMore, IconX, IconPlus } from '@/components/icons';

const DAY_COLUMN_WIDTH = 64;
const DAY_COLUMN_GAP = 8;

export function HabitTrackerView() {
  const weekDays = buildRollingWeekEndingOn(new Date());
  const { habits, loading, isCheckedIn, toggleCheckin, createHabit, deleteHabit } = useHabits(weekDays);
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState('');

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    await createHabit({ name: trimmed });
    setNewName('');
    setShowForm(false);
  }

  const today = new Date();

  return (
    <div className="flex h-full flex-col">
      <ViewHeader
        icon={<IconClock size={18} />}
        title="Habits"
        actions={
          <>
            <button
              type="button"
              onClick={() => setShowForm((s) => !s)}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs"
              style={{ background: 'var(--surface)' }}
            >
              <IconPlus size={13} />
              Add habit
            </button>
            <button
              type="button"
              aria-label="More options"
              title="More options"
              className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-[var(--surface-hover)]"
              style={{ color: 'var(--foreground-muted)' }}
            >
              <IconMore size={16} />
            </button>
          </>
        }
      />

      {showForm && (
        <form onSubmit={handleCreate} className="mb-4 flex gap-2">
          <input
            type="text"
            autoFocus
            placeholder="Habit name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="flex-1 rounded-md px-3 py-1.5 text-sm outline-none"
            style={{ background: 'var(--surface)' }}
          />
          <button
            type="submit"
            className="rounded-md px-3 py-1.5 text-sm font-medium text-white"
            style={{ background: 'var(--color-brand)' }}
          >
            Save
          </button>
        </form>
      )}

      <div
        className="mb-2 grid"
        style={{
          gridTemplateColumns: `minmax(160px, 1fr) repeat(7, ${DAY_COLUMN_WIDTH}px)`,
          columnGap: DAY_COLUMN_GAP,
        }}
      >
        <div />
        {weekDays.map((day) => {
          const today = isSameDay(day, new Date());
          return (
            <div
              key={day.toISOString()}
              className="flex flex-col items-center justify-center rounded-lg py-2.5"
              style={{ background: today ? 'var(--surface-hover)' : undefined }}
            >
              <div
                className="text-[11px]"
                style={{ color: today ? 'var(--color-brand)' : 'var(--foreground-muted)' }}
              >
                {day.toLocaleDateString([], { weekday: 'short' })}
              </div>
              <div
                className="text-xs font-bold"
                style={{ color: today ? 'var(--color-brand)' : 'var(--foreground-muted)' }}
              >
                {day.getDate()}
              </div>
            </div>
          );
        })}
      </div>

      {!loading && habits.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center" style={{ color: 'var(--foreground-muted)' }}>
          <p className="text-sm font-medium">No habits tracked yet</p>
          <p className="text-xs">Start one and build momentum, one day at a time</p>
        </div>
      )}

      <div className="space-y-1">
        {habits.map((habit) => {
          const checkinDates = weekDays
            .filter((d) => isCheckedIn(habit.id, d))
            .map((d) => d.toISOString().slice(0, 10));
          const streak = computeCurrentStreak(checkinDates, today);

          return (
            <div
              key={habit.id}
              className="group grid items-center rounded-md py-2"
              style={{
                gridTemplateColumns: `minmax(160px, 1fr) repeat(7, ${DAY_COLUMN_WIDTH}px)`,
                columnGap: DAY_COLUMN_GAP,
              }}
            >
              <div className="flex items-center gap-2 pl-1">
                <span className="text-lg">{habit.icon}</span>
                <div>
                  <p className="text-sm">{habit.name}</p>
                  <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
                    🔥 {streak} Day{streak === 1 ? '' : 's'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteHabit(habit.id)}
                  className="ml-auto text-xs opacity-0 group-hover:opacity-100"
                  style={{ color: 'var(--color-danger)' }}
                  aria-label={`Delete ${habit.name}`}
                >
                  <IconX size={13} />
                </button>
              </div>

              {weekDays.map((day) => {
                const checked = isCheckedIn(habit.id, day);
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => toggleCheckin(habit.id, day)}
                    aria-label={`Toggle ${habit.name} for ${day.toDateString()}`}
                    className="mx-auto flex h-7 w-7 items-center justify-center rounded-full border-2 text-sm text-white"
                    style={{
                      borderColor: checked ? 'var(--color-brand)' : 'var(--border)',
                      background: checked ? 'var(--color-brand)' : 'transparent',
                    }}
                  >
                    {checked ? '✓' : ''}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
