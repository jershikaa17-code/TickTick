import type { Task } from '@/lib/repositories/taskRepository';

function formatIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

/**
 * Builds a minimal but valid ICS feed from tasks that have a schedulable
 * date (scheduled_start, or due_date as a fallback for all-day items).
 * This is the architectural seed for subscription-calendar sync — a future
 * Google/Outlook OAuth integration would reuse the same event list, just
 * pushing it via their API instead of serving a static feed.
 */
export function buildIcsFeed(tasks: Task[]): string {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TickTick Clone//EN',
    'CALSCALE:GREGORIAN',
  ];

  for (const task of tasks) {
    const start = task.scheduled_start ?? task.due_date;
    if (!start) continue;

    const end = task.scheduled_end ?? new Date(start.getTime() + 30 * 60_000);

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${task.id}@ticktick-clone`);
    lines.push(`DTSTAMP:${formatIcsDate(new Date())}`);
    lines.push(`DTSTART:${formatIcsDate(start)}`);
    lines.push(`DTEND:${formatIcsDate(end)}`);
    lines.push(`SUMMARY:${escapeIcsText(task.title)}`);
    if (task.description) {
      lines.push(`DESCRIPTION:${escapeIcsText(task.description)}`);
    }
    lines.push(`STATUS:${task.status === 'completed' ? 'COMPLETED' : 'CONFIRMED'}`);
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}
