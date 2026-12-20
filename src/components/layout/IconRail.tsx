'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';
import { apiFetch } from '@/lib/apiClient';

const NAV_ITEMS = [
  { href: '/app', label: 'Tasks', icon: '☑' },
  { href: '/app/calendar', label: 'Calendar', icon: '🗓' },
  { href: '/app/matrix', label: 'Eisenhower Matrix', icon: '◱' },
  { href: '/app/pomodoro', label: 'Pomodoro', icon: '◉' },
  { href: '/app/habits', label: 'Habit Tracker', icon: '🕐' },
  { href: '/app/stats', label: 'Statistics', icon: '📊' },
];

export function IconRail() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useCurrentUser();
  const [syncing, setSyncing] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  async function handleLogout() {
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    router.push('/login');
    router.refresh();
  }

  function handleSync() {
    setSyncing(true);
    router.refresh();
    setTimeout(() => setSyncing(false), 600);
  }

  return (
    <div
      className="flex h-full flex-col items-center justify-between py-3"
      style={{ width: 'var(--icon-rail-width)', background: 'var(--surface)' }}
    >
      <div className="flex flex-col items-center gap-3">
        <div
          className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white"
          style={{ background: 'var(--color-brand)' }}
          title={user?.name}
        >
          {user?.name?.[0]?.toUpperCase() ?? '•'}
        </div>

        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              aria-label={item.label}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-lg"
              style={{
                background: active ? 'var(--color-brand)' : 'transparent',
                color: active ? '#ffffff' : 'var(--foreground-muted)',
              }}
            >
              {item.icon}
            </Link>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={handleSync}
          title="Sync"
          aria-label="Sync"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-lg"
          style={{
            color: 'var(--foreground-muted)',
            transform: syncing ? 'rotate(180deg)' : undefined,
            transition: 'transform 0.5s ease',
          }}
        >
          ⟳
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen((open) => !open)}
            title="Notifications"
            aria-label="Notifications"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-lg"
            style={{ color: 'var(--foreground-muted)' }}
          >
            🔔
          </button>
          {notificationsOpen && (
            <div
              className="absolute bottom-0 left-11 z-10 w-56 rounded-md border p-3 text-xs shadow-lg"
              style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
            >
              <p className="font-semibold">Notifications</p>
              <p className="mt-1" style={{ color: 'var(--foreground-muted)' }}>
                You&apos;re all caught up.
              </p>
            </div>
          )}
        </div>

        <Link
          href="/app/settings"
          title="Settings"
          aria-label="Settings"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-lg"
          style={{ color: 'var(--foreground-muted)' }}
        >
          ⚙
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          title="Log out"
          aria-label="Log out"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-lg"
          style={{ color: 'var(--foreground-muted)' }}
        >
          ⎋
        </button>
      </div>
    </div>
  );
}
