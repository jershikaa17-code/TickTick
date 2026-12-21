'use client';

import { useState, type FormEvent } from 'react';
import { IconPlus } from '@/components/icons';

export function AddTaskInput({ onAdd }: { onAdd: (title: string) => Promise<void> }) {
  const [title, setTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [focused, setFocused] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || submitting) return;

    setSubmitting(true);
    setTitle('');
    try {
      await onAdd(trimmed);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-1">
      <div
        className="flex items-center gap-2 rounded-lg px-3 py-2.5 transition-colors"
        style={{
          background: 'var(--surface)',
          outline: focused ? '1.5px solid var(--color-brand)' : '1.5px solid transparent',
        }}
      >
        <IconPlus
          size={16}
          style={{ color: focused ? 'var(--color-brand)' : 'var(--foreground-muted)' }}
        />
        <input
          type="text"
          placeholder="Add task"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="w-full bg-transparent text-[13.5px] outline-none placeholder:text-[var(--foreground-muted)]"
        />
      </div>
    </form>
  );
}
