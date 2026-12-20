/**
 * Day-boundary math for smart lists (Today/Tomorrow/Upcoming), done against
 * a caller-supplied timezone offset rather than the server's local zone so
 * boundaries line up with the user's actual day, not the server's.
 *
 * `tzOffsetMinutes` follows the convention: local time = UTC time +
 * tzOffsetMinutes. E.g. IST (UTC+5:30) is +330, PST (UTC-8) is -480.
 * This models a fixed offset (no DST transition awareness), which is a
 * reasonable approximation for day-boundary purposes.
 */

function startOfLocalDayUtc(instant: Date, tzOffsetMinutes: number, dayShift = 0): Date {
  const localMillis = instant.getTime() + tzOffsetMinutes * 60_000;
  const localDate = new Date(localMillis);

  const localMidnightMillis = Date.UTC(
    localDate.getUTCFullYear(),
    localDate.getUTCMonth(),
    localDate.getUTCDate() + dayShift,
    0,
    0,
    0,
    0,
  );

  return new Date(localMidnightMillis - tzOffsetMinutes * 60_000);
}

export interface DateRange {
  start: Date;
  end: Date;
}

export function todayRange(now: Date, tzOffsetMinutes: number): DateRange {
  const start = startOfLocalDayUtc(now, tzOffsetMinutes, 0);
  const end = startOfLocalDayUtc(now, tzOffsetMinutes, 1);
  return { start, end };
}

export function tomorrowRange(now: Date, tzOffsetMinutes: number): DateRange {
  const start = startOfLocalDayUtc(now, tzOffsetMinutes, 1);
  const end = startOfLocalDayUtc(now, tzOffsetMinutes, 2);
  return { start, end };
}

export function upcomingRange(now: Date, tzOffsetMinutes: number, days: number): DateRange {
  const start = startOfLocalDayUtc(now, tzOffsetMinutes, 0);
  const end = startOfLocalDayUtc(now, tzOffsetMinutes, days);
  return { start, end };
}
