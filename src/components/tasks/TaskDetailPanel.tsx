'use client';

import { useState } from 'react';
import type { Task } from '@/lib/repositories/taskRepository';
import type { UpdateTaskInput } from '@/lib/validation/task';
import { PRIORITY_LABELS, PRIORITY_ORDER } from './priority';

interface TaskDetailPanelProps {
  task: Task;
  onClose: () => void;
  onSave: (taskId: string, input: UpdateTaskInput) => Promise<void>;
}

function toDateInputValue(date: Date | string | null): string {
  if (!date) return '';
  return new Date(date).toISOString().slice(0, 10);
}

export function TaskDetailPanel({ task, onClose, onSave }: TaskDetailPanelProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(toDateInputValue(task.due_date));
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await onSave(task.id, {
        title: title.trim() || task.title,
        description: description.trim() === '' ? null : description,
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="w-80 shrink-0 border-l p-4"
      style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-medium">Task details</h2>
        <button type="button" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>

      <div className="space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm font-medium"
          style={{ borderColor: 'var(--border)' }}
        />

        <textarea
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          className="w-full rounded-md border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border)' }}
        />

        <div>
          <label className="mb-1 block text-xs" style={{ color: 'var(--foreground-muted)' }}>
            Priority
          </label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as Task['priority'])}
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: 'var(--border)' }}
          >
            {PRIORITY_ORDER.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>
        </div>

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

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="w-full rounded-md px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          style={{ background: 'var(--color-brand)' }}
        >
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  );
}
