'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';
import { apiFetch } from '@/lib/apiClient';
import {
  IconTasksFill,
  IconCalendarFill,
  IconMatrixFill,
  IconFocusFill,
  IconHabitFill,
  IconStatsFill,
  IconSearchFill,
  IconSyncFill,
  IconBellFill,
  IconSettingsFill,
  IconLogoutFill,
} from '@/components/icons';
import { SearchModal } from './SearchModal';
import { NotificationsPanel } from './NotificationsPanel';
import { useNotifications } from '@/lib/hooks/useNotifications';

const NAV_ITEMS = [
  { href: '/app/all', label: 'All Tasks', Icon: IconTasksFill },
  { href: '/app/calendar', label: 'Calendar', Icon: IconCalendarFill },
  { href: '/app/matrix', label: 'Eisenhower Matrix', Icon: IconMatrixFill },
  { href: '/app/pomodoro', label: 'Pomodoro', Icon: IconFocusFill },
  { href: '/app/habits', label: 'Habit Tracker', Icon: IconHabitFill },
  { href: '/app/stats', label: 'Statistics', Icon: IconStatsFill },
];

export function IconRail() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useCurrentUser();
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [syncing, setSyncing] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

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
      style={{ width: 'var(--icon-rail-width)', background: 'var(--rail-bg)' }}
    >
      <div className="flex flex-col items-center gap-1">
        <div
          className="mb-2 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white"
          style={{ background: 'var(--color-brand)' }}
          title={user?.name}
        >
          {user?.name?.[0]?.toUpperCase() ?? '•'}
        </div>

        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              title={label}
              aria-label={label}
              className="flex h-10 w-10 items-center justify-center rounded-lg"
            >
              {active ? (
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-lg"
                  style={{ background: 'var(--color-brand)', color: '#ffffff' }}
                >
                  <Icon size={22} />
                </span>
              ) : (
                <span
                  className="flex opacity-40 transition-opacity hover:opacity-60"
                  style={{ color: 'var(--foreground)' }}
                >
                  <Icon size={28} />
                </span>
              )}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          title="Search"
          aria-label="Search"
          className="flex h-10 w-10 items-center justify-center rounded-lg opacity-40 transition-opacity hover:opacity-60"
          style={{ color: 'var(--foreground)' }}
        >
          <IconSearchFill size={28} />
        </button>
      </div>

      <div className="flex flex-col items-center gap-1">
        <button
          type="button"
          onClick={handleSync}
          title="Sync"
          aria-label="Sync"
          className="flex h-10 w-10 items-center justify-center rounded-lg opacity-40 transition-opacity hover:opacity-60"
          style={{
            color: 'var(--foreground)',
            transform: syncing ? 'rotate(180deg)' : undefined,
            transition: 'transform 0.5s ease',
          }}
        >
          <IconSyncFill size={28} />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen((open) => !open)}
            title="Notifications"
            aria-label="Notifications"
            className="group relative flex h-10 w-10 items-center justify-center rounded-lg"
          >
            <span
              className="flex opacity-40 transition-opacity group-hover:opacity-60"
              style={{ color: 'var(--foreground)' }}
            >
              <IconBellFill size={28} />
            </span>
            {unreadCount > 0 && (
              <span
                className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-none text-white"
                style={{ background: 'var(--color-danger)' }}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
          {notificationsOpen && (
            <NotificationsPanel
              notifications={notifications}
              onMarkRead={markRead}
              onMarkAllRead={markAllRead}
              onClose={() => setNotificationsOpen(false)}
            />
          )}
        </div>

        <Link
          href="/app/settings"
          title="Settings"
          aria-label="Settings"
          className="flex h-10 w-10 items-center justify-center rounded-lg opacity-40 transition-opacity hover:opacity-60"
          style={{ color: 'var(--foreground)' }}
        >
          <IconSettingsFill size={28} />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          title="Log out"
          aria-label="Log out"
          className="flex h-10 w-10 items-center justify-center rounded-lg opacity-40 transition-opacity hover:opacity-60"
          style={{ color: 'var(--foreground)' }}
        >
          <IconLogoutFill size={28} />
        </button>
      </div>

      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}
    </div>
  );
}
