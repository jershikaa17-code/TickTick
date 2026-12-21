'use client';

import { useState, type FormEvent } from 'react';
import { useSubtasks } from '@/lib/hooks/useSubtasks';
import { IconX } from '@/components/icons';

export function SubtaskList({ taskId, onChange }: { taskId: string; onChange?: () => void }) {
  const { subtasks, addSubtask, toggleSubtask, removeSubtask } = useSubtasks(taskId, onChange);
  const [title, setTitle] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setTitle('');
    await addSubtask(trimmed);
  }

  const completedCount = subtasks.filter((s) => s.is_completed).length;

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
          Checklist
        </label>
        {subtasks.length > 0 && (
          <span className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
            {completedCount}/{subtasks.length}
          </span>
        )}
      </div>

      <div className="space-y-1">
        {subtasks.map((subtask) => (
          <div key={subtask.id} className="group flex items-center gap-2">
            <input
              type="checkbox"
              checked={subtask.is_completed}
              onChange={() => toggleSubtask(subtask)}
              className="h-3.5 w-3.5"
            />
            <span
              className="flex-1 text-sm"
              style={{
                textDecoration: subtask.is_completed ? 'line-through' : 'none',
                color: subtask.is_completed ? 'var(--foreground-muted)' : 'var(--foreground)',
              }}
            >
              {subtask.title}
            </span>
            <button
              type="button"
              onClick={() => removeSubtask(subtask.id)}
              aria-label="Remove subtask"
              className="opacity-0 group-hover:opacity-100"
              style={{ color: 'var(--color-danger)' }}
            >
              <IconX size={13} />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-2">
        <input
          type="text"
          placeholder="+ Add subtask"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-md border px-2 py-1 text-sm"
          style={{ borderColor: 'var(--border)' }}
        />
      </form>
    </div>
  );
}
