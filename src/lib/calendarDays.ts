/** Pure date-grid helpers for the calendar views — unit-testable, no DOM. */

export function startOfMonthGrid(year: number, month: number, weekStartsOn: 0 | 1): Date {
  const firstOfMonth = new Date(year, month, 1);
  const dayOfWeek = firstOfMonth.getDay();
  const offset = (dayOfWeek - weekStartsOn + 7) % 7;
  const start = new Date(year, month, 1 - offset);
  start.setHours(0, 0, 0, 0);
  return start;
}

export function buildMonthGrid(year: number, month: number, weekStartsOn: 0 | 1): Date[] {
  const start = startOfMonthGrid(year, month, weekStartsOn);
  const days: Date[] = [];
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(d);
  }
  return days;
}

export function startOfWeek(date: Date, weekStartsOn: 0 | 1): Date {
  const d = new Date(date);
  const offset = (d.getDay() - weekStartsOn + 7) % 7;
  d.setDate(d.getDate() - offset);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function buildWeekDays(date: Date, weekStartsOn: 0 | 1): Date[] {
  const start = startOfWeek(date, weekStartsOn);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

/** Seven consecutive days ending at `date` (inclusive) — e.g. for a trailing
 * habit-tracker week that always ends on today, rather than a fixed
 * Sun-Sat/Mon-Sun calendar week. */
export function buildRollingWeekEndingOn(date: Date): Date[] {
  const end = new Date(date);
  end.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(end);
    d.setDate(end.getDate() - (6 - i));
    return d;
  });
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
  );
}
