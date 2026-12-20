'use client';

import { useState, type FormEvent } from 'react';

export function AddTaskInput({ onAdd }: { onAdd: (title: string) => Promise<void> }) {
  const [title, setTitle] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
    <form onSubmit={handleSubmit} className="mb-2">
      <input
        type="text"
        placeholder="+ Add task"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full rounded-md px-3 py-2.5 text-[13px] outline-none"
        style={{ background: 'var(--surface)' }}
      />
    </form>
  );
}
