'use client';

import { useState } from 'react';
import type { Task } from '@/lib/repositories/taskRepository';
import type { UpdateTaskInput } from '@/lib/validation/task';
import { PRIORITY_LABELS, PRIORITY_ORDER, PRIORITY_COLORS } from './priority';
import { SubtaskList } from './SubtaskList';
import { RecurrencePicker, type RecurrenceFreqOption } from './RecurrencePicker';
import { ReminderList } from './ReminderList';
import { AttachmentList } from './AttachmentList';
import { IconX, IconFlag } from '@/components/icons';
import { Menu, MenuItem } from '@/components/ui/Menu';

interface TaskDetailPanelProps {
  task: Task;
  onClose: () => void;
  onSave: (taskId: string, input: UpdateTaskInput) => Promise<void>;
  onSubtasksChanged?: () => void;
}

function toDateInputValue(date: Date | string | null): string {
  if (!date) return '';
  return new Date(date).toISOString().slice(0, 10);
}

function parseRule(rule: string | null): { freq: RecurrenceFreqOption; interval: number } {
  if (!rule) return { freq: '', interval: 1 };
  const match = /^FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)(;INTERVAL=(\d+))?$/.exec(rule);
  if (!match) return { freq: '', interval: 1 };
  return { freq: match[1] as RecurrenceFreqOption, interval: match[3] ? Number(match[3]) : 1 };
}

function buildRule(freq: RecurrenceFreqOption, interval: number): string | null {
  if (!freq) return null;
  return interval > 1 ? `FREQ=${freq};INTERVAL=${interval}` : `FREQ=${freq}`;
}

export function TaskDetailPanel({ task, onClose, onSave, onSubtasksChanged }: TaskDetailPanelProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(toDateInputValue(task.due_date));
  const initialRule = parseRule(task.recurrence_rule);
  const [recurrenceFreq, setRecurrenceFreq] = useState<RecurrenceFreqOption>(initialRule.freq);
  const [recurrenceInterval, setRecurrenceInterval] = useState(initialRule.interval);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await onSave(task.id, {
        title: title.trim() || task.title,
        description: description.trim() === '' ? null : description,
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        recurrenceRule: buildRule(recurrenceFreq, recurrenceInterval),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="w-80 shrink-0 overflow-y-auto border-l p-4"
      style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
    >
      <div className="mb-3 flex items-center justify-between">
        <Menu
          width={150}
          trigger={({ toggle }) => (
            <button
              type="button"
              onClick={toggle}
              className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs hover:bg-[var(--surface-hover)]"
              style={{ color: priority === 'none' ? 'var(--foreground-muted)' : PRIORITY_COLORS[priority] }}
            >
              <IconFlag size={14} />
              {PRIORITY_LABELS[priority]}
            </button>
          )}
        >
          {(close) =>
            PRIORITY_ORDER.map((p) => (
              <MenuItem
                key={p}
                active={priority === p}
                onClick={() => {
                  setPriority(p);
                  close();
                }}
              >
                {PRIORITY_LABELS[p]}
              </MenuItem>
            ))
          }
        </Menu>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-md p-1 hover:bg-[var(--surface-hover)]"
          style={{ color: 'var(--foreground-muted)' }}
        >
          <IconX size={16} />
        </button>
      </div>

      <div className="space-y-4">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-transparent text-[15px] font-semibold outline-none"
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="w-full rounded-md border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border)' }}
        />

        <div>
          <label className="mb-1 block text-xs" style={{ color: 'var(--foreground-muted)' }}>
            Due date
          </label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: 'var(--border)' }}
          />
        </div>

        <RecurrencePicker
          freq={recurrenceFreq}
          interval={recurrenceInterval}
          onChange={(freq, interval) => {
            setRecurrenceFreq(freq);
            setRecurrenceInterval(interval);
          }}
        />

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="w-full rounded-md px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          style={{ background: 'var(--color-brand)' }}
        >
          {saving ? 'Saving…' : 'Save'}
        </button>

        <hr style={{ borderColor: 'var(--border)' }} />

        <SubtaskList taskId={task.id} onChange={onSubtasksChanged} />

        <hr style={{ borderColor: 'var(--border)' }} />

        <ReminderList taskId={task.id} />

        <hr style={{ borderColor: 'var(--border)' }} />

        <AttachmentList taskId={task.id} />
      </div>
    </div>
  );
}
