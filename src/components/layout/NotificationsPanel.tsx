'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { NotificationWithTask } from '@/lib/repositories/notificationRepository';
import { IconBell } from '@/components/icons';

function timeAgo(date: Date | string): string {
  const diffMs = Date.now() - new Date(date).getTime();
  const minutes = Math.round(diffMs / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

interface NotificationsPanelProps {
  notifications: NotificationWithTask[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClose: () => void;
}

export function NotificationsPanel({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClose,
}: NotificationsPanelProps) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute bottom-0 left-11 z-20 flex max-h-[26rem] w-72 flex-col overflow-hidden rounded-lg border shadow-lg"
      style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center justify-between border-b px-3 py-2" style={{ borderColor: 'var(--border)' }}>
        <p className="text-sm font-semibold">Notifications</p>
        {notifications.length > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="text-xs"
            style={{ color: 'var(--color-brand)' }}
          >
            Mark all read
          </button>
        )}
      </div>

      <div className="overflow-y-auto">
        {notifications.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
            <IconBell size={22} style={{ color: 'var(--foreground-muted)' }} />
            <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
              You&apos;re all caught up.
            </p>
          </div>
        )}
        {notifications.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => {
              onMarkRead(n.id);
              if (n.list_id) router.push(`/app/list/${n.list_id}`);
              onClose();
            }}
            className="flex w-full items-start gap-2 px-3 py-2.5 text-left hover:bg-[var(--surface-hover)]"
          >
            <span
              className="mt-1.5 h-[7px] w-[7px] shrink-0 rounded-full"
              style={{ background: n.read_at ? 'transparent' : 'var(--color-brand)' }}
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px]" style={{ fontWeight: n.read_at ? 400 : 600 }}>
                {n.title}
              </span>
              {n.body && (
                <span className="block truncate text-xs" style={{ color: 'var(--foreground-muted)' }}>
                  {n.body}
                </span>
              )}
              <span className="block text-xs" style={{ color: 'var(--foreground-muted)' }}>
                {timeAgo(n.created_at)}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
