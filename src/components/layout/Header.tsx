'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/apiClient';

export function Header() {
  const router = useRouter();

  async function handleLogout() {
    await apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined);
    router.push('/login');
    router.refresh();
  }

  return (
    <header
      className="flex items-center justify-between border-b px-4"
      style={{
        height: 'var(--header-height)',
        borderColor: 'var(--border)',
        background: 'var(--background)',
      }}
    >
      <div className="text-sm" style={{ color: 'var(--foreground-muted)' }}>
        Search tasks…
      </div>
      <div className="flex items-center gap-4 text-sm">
        <Link href="/app/settings" className="hover:underline">
          Settings
        </Link>
        <button onClick={handleLogout} className="hover:underline">
          Log out
        </button>
      </div>
    </header>
  );
}
