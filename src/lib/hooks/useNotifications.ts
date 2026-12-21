'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';
import type { NotificationWithTask } from '@/lib/repositories/notificationRepository';

const POLL_INTERVAL_MS = 60_000;

export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationWithTask[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const refetch = useCallback(async () => {
    const data = await apiFetch<{ notifications: NotificationWithTask[]; unreadCount: number }>(
      '/api/notifications',
    );
    setNotifications(data.notifications);
    setUnreadCount(data.unreadCount);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    refetch().catch(() => undefined);
    const interval = setInterval(() => refetch().catch(() => undefined), POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [refetch]);

  async function markRead(id: string) {
    setNotifications((current) =>
      current.map((n) => (n.id === id ? { ...n, read_at: n.read_at ?? new Date() } : n)),
    );
    setUnreadCount((count) => Math.max(0, count - 1));
    await apiFetch(`/api/notifications/${id}`, { method: 'PATCH' }).catch(() => undefined);
  }

  async function markAllRead() {
    setNotifications((current) => current.map((n) => ({ ...n, read_at: n.read_at ?? new Date() })));
    setUnreadCount(0);
    await apiFetch('/api/notifications/read-all', { method: 'POST' }).catch(() => undefined);
  }

  return { notifications, unreadCount, refetch, markRead, markAllRead };
}
