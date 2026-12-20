'use client';

import { useEffect, useState } from 'react';

export interface CalendarSettings {
  weekStartsOn: 0 | 1;
  workingHoursStart: number;
  workingHoursEnd: number;
}

const DEFAULT_SETTINGS: CalendarSettings = {
  weekStartsOn: 0,
  workingHoursStart: 9,
  workingHoursEnd: 18,
};

const STORAGE_KEY = 'calendar-settings';

export function useCalendarSettings() {
  const [settings, setSettings] = useState<CalendarSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of a per-viewer preference
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
      }
    } catch {
      // Private browsing / blocked storage — fall back to defaults silently.
    }
  }, []);

  function update(partial: Partial<CalendarSettings>) {
    setSettings((current) => {
      const next = { ...current, ...partial };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage failures; the in-memory value still applies this session.
      }
      return next;
    });
  }

  return { settings, update };
}
