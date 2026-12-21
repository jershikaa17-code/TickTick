'use client';

import { useEffect, useRef, useState } from 'react';
import { usePomodoro } from '@/lib/hooks/usePomodoro';
import { ViewHeader } from '@/components/layout/ViewHeader';
import { IconTarget } from '@/components/icons';

const FOCUS_SECONDS = 25 * 60;

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, '0');
  const s = Math.floor(totalSeconds % 60)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}`;
}

function formatDuration(totalSeconds: number): { h: number; m: number } {
  return { h: Math.floor(totalSeconds / 3600), m: Math.floor((totalSeconds % 3600) / 60) };
}

export function PomodoroView() {
  const { stats, todaySessions, activeSession, start, complete, discard } = usePomodoro();
  const [mode, setMode] = useState<'pomo' | 'stopwatch'>('pomo');
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setElapsed((e) => {
        const next = e + 1;
        if (mode === 'pomo' && next >= FOCUS_SECONDS && activeSession) {
          // Tick-driven side effect (not a derived-state effect): the
          // interval callback is the actual event source for "timer hit
          // zero," so acting on it here avoids a synchronous setState loop
          // between a separate effect and its own trigger condition.
          setRunning(false);
          complete(activeSession.id);
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, mode, activeSession, complete]);

  async function handleStart() {
    await start();
    setElapsed(0);
    setRunning(true);
  }

  function handlePause() {
    setRunning(false);
  }

  function handleResume() {
    setRunning(true);
  }

  async function handleStop() {
    setRunning(false);
    if (activeSession) await complete(activeSession.id);
    setElapsed(0);
  }

  const displaySeconds = mode === 'pomo' ? Math.max(FOCUS_SECONDS - elapsed, 0) : elapsed;
  const progress = mode === 'pomo' ? elapsed / FOCUS_SECONDS : 0;
  const todayFocus = stats ? formatDuration(stats.todaySeconds) : { h: 0, m: 0 };
  const totalFocus = stats ? formatDuration(stats.totalSeconds) : { h: 0, m: 0 };

  return (
    <div className="flex h-full flex-col">
      <ViewHeader icon={<IconTarget size={18} />} title="Pomodoro" />
      <div className="flex flex-1 gap-8">
      <div className="flex flex-1 flex-col items-center">
        <div className="mb-6 flex rounded-full p-1" style={{ background: 'var(--surface)' }}>
          <button
            type="button"
            onClick={() => setMode('pomo')}
            className="rounded-full px-4 py-1.5 text-sm"
            style={{
              background: mode === 'pomo' ? 'var(--background)' : 'transparent',
              fontWeight: mode === 'pomo' ? 600 : 400,
            }}
          >
            Pomo
          </button>
          <button
            type="button"
            onClick={() => setMode('stopwatch')}
            className="rounded-full px-4 py-1.5 text-sm"
            style={{
              background: mode === 'stopwatch' ? 'var(--background)' : 'transparent',
              fontWeight: mode === 'stopwatch' ? 600 : 400,
            }}
          >
            Stopwatch
          </button>
        </div>

        <div
          className="relative mt-4 flex h-64 w-64 items-center justify-center rounded-full"
          style={{
            background: `conic-gradient(var(--color-brand) ${progress * 360}deg, var(--surface) 0deg)`,
          }}
        >
          <div
            className="flex h-56 w-56 items-center justify-center rounded-full text-4xl font-semibold"
            style={{ background: 'var(--background)' }}
          >
            {formatClock(displaySeconds)}
          </div>
        </div>

        <div className="mt-8">
          {!running && !activeSession && (
            <button
              type="button"
              onClick={handleStart}
              className="rounded-full px-8 py-2.5 text-sm font-medium text-white"
              style={{ background: 'var(--color-brand)' }}
            >
              Start
            </button>
          )}
          {running && (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handlePause}
                className="rounded-full px-6 py-2.5 text-sm"
                style={{ background: 'var(--surface)' }}
              >
                Pause
              </button>
              <button
                type="button"
                onClick={handleStop}
                className="rounded-full px-6 py-2.5 text-sm font-medium text-white"
                style={{ background: 'var(--color-brand)' }}
              >
                Finish
              </button>
            </div>
          )}
          {!running && activeSession && (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleResume}
                className="rounded-full px-6 py-2.5 text-sm font-medium text-white"
                style={{ background: 'var(--color-brand)' }}
              >
                Resume
              </button>
              <button
                type="button"
                onClick={() => {
                  discard();
                  setElapsed(0);
                }}
                className="rounded-full px-6 py-2.5 text-sm"
                style={{ background: 'var(--surface)' }}
              >
                Discard
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="w-72 shrink-0">
        <h2 className="mb-3 text-sm font-semibold">Overview</h2>
        <div className="grid grid-cols-2 gap-2">
          <StatTile label="Today's Pomo" value={String(stats?.todayCount ?? 0)} />
          <StatTile label="Today's Focus" value={`${todayFocus.h}h ${todayFocus.m}m`} />
          <StatTile label="Total Pomo" value={String(stats?.totalCount ?? 0)} />
          <StatTile label="Total Focus Duration" value={`${totalFocus.h}h ${totalFocus.m}m`} />
        </div>

        <h2 className="mb-2 mt-5 text-sm font-semibold">Focus Record</h2>
        {todaySessions.length === 0 ? (
          <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
            No focus record yet
          </p>
        ) : (
          <ul className="space-y-1">
            {todaySessions.map((s) => (
              <li key={s.id} className="flex justify-between text-xs" style={{ color: 'var(--foreground-muted)' }}>
                <span>{new Date(s.started_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
                <span>{Math.round((s.duration_seconds ?? 0) / 60)}m</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      </div>
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md p-3" style={{ background: 'var(--surface)' }}>
      <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
        {label}
      </p>
      <p className="text-lg font-semibold">{value}</p>
    </div>
  );
}
