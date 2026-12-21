'use client';

import { useState } from 'react';
import { useReminders } from '@/lib/hooks/useReminders';
import { IconX } from '@/components/icons';

function toDatetimeLocalValue(date: Date | string): string {
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ReminderList({ taskId }: { taskId: string }) {
  const { reminders, addReminder, removeReminder } = useReminders(taskId);
  const [newRemindAt, setNewRemindAt] = useState('');

  async function handleAdd() {
    if (!newRemindAt) return;
    await addReminder(new Date(newRemindAt).toISOString());
    setNewRemindAt('');
  }

  return (
    <div>
      <label className="mb-1 block text-xs" style={{ color: 'var(--foreground-muted)' }}>
        Reminders
      </label>

      <div className="space-y-1">
        {reminders.map((reminder) => (
          <div key={reminder.id} className="flex items-center justify-between text-sm">
            <span>{toDatetimeLocalValue(reminder.remind_at).replace('T', ' ')}</span>
            <button
              type="button"
              onClick={() => removeReminder(reminder.id)}
              aria-label="Remove reminder"
              style={{ color: 'var(--color-danger)' }}
            >
              <IconX size={13} />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-2 flex gap-2">
        <input
          type="datetime-local"
          value={newRemindAt}
          onChange={(e) => setNewRemindAt(e.target.value)}
          className="flex-1 rounded-md border px-2 py-1 text-sm"
          style={{ borderColor: 'var(--border)' }}
        />
        <button
          type="button"
          onClick={handleAdd}
          className="rounded-md border px-2 py-1 text-sm"
          style={{ borderColor: 'var(--border)' }}
        >
          Add
        </button>
      </div>
    </div>
  );
}
