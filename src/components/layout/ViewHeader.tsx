'use client';

import type { ReactNode } from 'react';
import { useSidebar } from './SidebarContext';
import { IconMenu } from '@/components/icons';

interface ViewHeaderProps {
  icon?: ReactNode;
  title: string;
  actions?: ReactNode;
}

export function ViewHeader({ icon, title, actions }: ViewHeaderProps) {
  const { collapsed, toggle } = useSidebar();
  return (
    <div className="mb-1 flex h-9 items-center justify-between">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? 'Show sidebar' : 'Hide sidebar'}
          className="-ml-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md hover:bg-[var(--surface-hover)]"
          style={{ color: 'var(--foreground-muted)' }}
        >
          <IconMenu size={17} />
        </button>
        {icon}
        <h1 className="truncate text-[17px] font-bold">{title}</h1>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-0.5">{actions}</div>}
    </div>
  );
}
