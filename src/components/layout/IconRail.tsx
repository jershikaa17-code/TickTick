'use client';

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

  async function handleLogout() {
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    router.push('/login');
    router.refresh();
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
