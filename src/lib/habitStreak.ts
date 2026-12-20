function toDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Current streak: consecutive calendar days (UTC) with a check-in, counting
 * backward from today. If today has no check-in yet, the streak still
 * counts from yesterday (so it doesn't reset to 0 the moment the clock
 * ticks past midnight before the user has had a chance to check in).
 */
export function computeCurrentStreak(checkinDates: string[], today: Date): number {
  const dates = new Set(checkinDates);
  let streak = 0;
  const cursor = new Date(today);
  cursor.setUTCHours(0, 0, 0, 0);

  if (!dates.has(toDateKey(cursor))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  while (dates.has(toDateKey(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}

/** Longest run of consecutive days anywhere in the check-in history. */
export function computeLongestStreak(checkinDates: string[]): number {
  if (checkinDates.length === 0) return 0;

  const sorted = [...checkinDates].sort();
  let longest = 1;
  let current = 1;

  for (let i = 1; i < sorted.length; i += 1) {
    const prev = new Date(sorted[i - 1]);
    const curr = new Date(sorted[i]);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (24 * 60 * 60 * 1000));

    if (diffDays === 1) {
      current += 1;
    } else if (diffDays > 1) {
      current = 1;
    }
    longest = Math.max(longest, current);
  }

  return longest;
}
