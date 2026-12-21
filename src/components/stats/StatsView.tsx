'use client';

import { useStats } from '@/lib/hooks/useStats';
import { CompletionCurveChart } from './CompletionCurveChart';
import { ViewHeader } from '@/components/layout/ViewHeader';
import { IconChartBar } from '@/components/icons';

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${h}h ${m}m`;
}

export function StatsView() {
  const { tasks, focus, curve, loading } = useStats();

  if (loading) {
    return <p style={{ color: 'var(--foreground-muted)' }}>Loading…</p>;
  }

  return (
    <div>
      <ViewHeader icon={<IconChartBar size={18} />} title="Statistics" />

      <div className="mb-4 flex gap-6 rounded-md p-3 text-sm" style={{ background: 'var(--surface)' }}>
        <span>
          <strong>{tasks?.totalTasks ?? 0}</strong> Tasks
        </span>
        <span>
          <strong>{tasks?.totalCompleted ?? 0}</strong> Completed
        </span>
        <span>
          <strong>{tasks?.totalLists ?? 0}</strong> Lists
        </span>
      </div>

      <h2 className="mb-2 text-sm font-semibold">Overview</h2>
      <div className="mb-5 grid grid-cols-3 gap-2">
        <StatTile label="Today's Completion" value={String(tasks?.todayCompleted ?? 0)} />
        <StatTile label="Today's Pomo" value={String(focus?.todayCount ?? 0)} />
        <StatTile label="Today's Focus" value={formatDuration(focus?.todaySeconds ?? 0)} />
        <StatTile label="Total Completion" value={String(tasks?.totalCompleted ?? 0)} />
        <StatTile label="Total Pomo" value={String(focus?.totalCount ?? 0)} />
        <StatTile label="Total Focus Duration" value={formatDuration(focus?.totalSeconds ?? 0)} />
      </div>

      <div className="rounded-md p-4" style={{ background: 'var(--surface)' }}>
        <h2 className="mb-2 text-sm font-semibold">Recent Completion Curve</h2>
        <CompletionCurveChart points={curve} />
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
