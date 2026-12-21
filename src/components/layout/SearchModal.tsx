'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/apiClient';
import type { Task } from '@/lib/repositories/taskRepository';
import { IconSearch, IconX } from '@/components/icons';
import { PRIORITY_COLORS } from '@/components/tasks/priority';

export function SearchModal({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    inputRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- debounced fetch on query change
    setLoading(true);
    const handle = setTimeout(async () => {
      try {
        const data = await apiFetch<{ tasks: Task[] }>(
          `/api/tasks?search=${encodeURIComponent(trimmed)}&pageSize=30`,
        );
        setResults(data.tasks);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(handle);
  }, [query]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh]"
      style={{ background: 'rgba(0,0,0,0.25)' }}
      onClick={onClose}
    >
      <div
        className="flex max-h-[70vh] w-full max-w-lg flex-col overflow-hidden rounded-xl shadow-2xl"
        style={{ background: 'var(--background)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: 'var(--border)' }}>
          <IconSearch size={17} style={{ color: 'var(--foreground-muted)' }} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!e.target.value.trim()) setResults([]);
            }}
            placeholder="Search tasks"
            className="flex-1 bg-transparent text-sm outline-none"
          />
          <button type="button" onClick={onClose} aria-label="Close search" style={{ color: 'var(--foreground-muted)' }}>
            <IconX size={16} />
          </button>
        </div>
        <div className="overflow-y-auto">
          {!query.trim() && (
            <p className="px-4 py-6 text-center text-xs" style={{ color: 'var(--foreground-muted)' }}>
              Search across all your tasks
            </p>
          )}
          {query.trim() && !loading && results.length === 0 && (
            <p className="px-4 py-6 text-center text-xs" style={{ color: 'var(--foreground-muted)' }}>
              No matching tasks
            </p>
          )}
          {results.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => {
                router.push(`/app/list/${task.list_id}`);
                onClose();
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-[13px] hover:bg-[var(--surface-hover)]"
            >
              <span
                className="h-[7px] w-[7px] shrink-0 rounded-full"
                style={{ background: PRIORITY_COLORS[task.priority] }}
              />
              <span className="truncate">{task.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
