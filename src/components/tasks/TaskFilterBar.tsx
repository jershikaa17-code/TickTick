'use client';

import { PRIORITY_LABELS, PRIORITY_ORDER } from './priority';
import type { Task } from '@/lib/repositories/taskRepository';
import { Menu, MenuItem, MenuSeparator } from '@/components/ui/Menu';
import { IconSort, IconMore } from '@/components/icons';

export type SortBy = 'sort_order' | 'due_date' | 'priority' | 'created_at' | 'title';

interface TaskFilterBarProps {
  priority: Task['priority'] | '';
  onPriorityChange: (value: Task['priority'] | '') => void;
  sortBy: SortBy;
  sortDir: 'asc' | 'desc';
  onSortChange: (sortBy: SortBy, sortDir: 'asc' | 'desc') => void;
}

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: 'sort_order', label: 'Manual order' },
  { value: 'due_date', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'created_at', label: 'Date created' },
  { value: 'title', label: 'Title' },
];

function HeaderIconButton({
  onClick,
  open,
  label,
  children,
}: {
  onClick: () => void;
  open: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-[var(--surface-hover)]"
      style={{ color: open ? 'var(--color-brand)' : 'var(--foreground-muted)' }}
    >
      {children}
    </button>
  );
}

export function TaskFilterBar({
  priority,
  onPriorityChange,
  sortBy,
  sortDir,
  onSortChange,
}: TaskFilterBarProps) {
  return (
    <>
      <Menu
        align="right"
        width={170}
        trigger={({ open, toggle }) => (
          <HeaderIconButton onClick={toggle} open={open} label="Sort">
            <IconSort size={16} />
          </HeaderIconButton>
        )}
      >
        {(close) => (
          <>
            {SORT_OPTIONS.map((opt) => (
              <MenuItem
                key={opt.value}
                active={sortBy === opt.value}
                onClick={() => {
                  onSortChange(opt.value, sortDir);
                  close();
                }}
              >
                {opt.label}
              </MenuItem>
            ))}
            <MenuSeparator />
            <MenuItem
              onClick={() => {
                onSortChange(sortBy, sortDir === 'asc' ? 'desc' : 'asc');
                close();
              }}
            >
              {sortDir === 'asc' ? 'Ascending' : 'Descending'}
            </MenuItem>
          </>
        )}
      </Menu>

      <Menu
        align="right"
        width={170}
        trigger={({ open, toggle }) => (
          <HeaderIconButton onClick={toggle} open={open} label="More">
            <IconMore size={16} />
          </HeaderIconButton>
        )}
      >
        {(close) => (
          <>
            <div className="px-3 pb-1 text-xs font-semibold" style={{ color: 'var(--foreground-muted)' }}>
              Filter by priority
            </div>
            <MenuItem
              active={priority === ''}
              onClick={() => {
                onPriorityChange('');
                close();
              }}
            >
              All priorities
            </MenuItem>
            {PRIORITY_ORDER.map((p) => (
              <MenuItem
                key={p}
                active={priority === p}
                onClick={() => {
                  onPriorityChange(p);
                  close();
                }}
              >
                {PRIORITY_LABELS[p]}
              </MenuItem>
            ))}
          </>
        )}
      </Menu>
    </>
  );
}
