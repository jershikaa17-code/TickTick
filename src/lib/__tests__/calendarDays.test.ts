import { describe, expect, it } from 'vitest';
import {
  buildMonthGrid,
  buildRollingWeekEndingOn,
  buildWeekDays,
  isSameDay,
  startOfWeek,
} from '../calendarDays';

describe('buildMonthGrid', () => {
  it('returns 42 days (6 full weeks)', () => {
    const grid = buildMonthGrid(2026, 2, 0); // March 2026
    expect(grid).toHaveLength(42);
  });

  it('starts on the configured week-start day and includes the 1st of the month', () => {
    // March 1, 2026 is a Sunday.
    const grid = buildMonthGrid(2026, 2, 0);
    expect(grid[0].getDay()).toBe(0);
    expect(grid.some((d) => d.getDate() === 1 && d.getMonth() === 2)).toBe(true);
  });

  it('shifts the grid start when week starts on Monday', () => {
    // March 1, 2026 is a Sunday, so a Monday-start grid begins Feb 23.
    const grid = buildMonthGrid(2026, 2, 1);
    expect(grid[0].getDay()).toBe(1);
    expect(grid[0].getMonth()).toBe(1);
    expect(grid[0].getDate()).toBe(23);
  });
});

describe('startOfWeek / buildWeekDays', () => {
  it('finds the Sunday of the week containing a given date', () => {
    const wed = new Date(2026, 2, 4); // Wednesday
    const sunday = startOfWeek(wed, 0);
    expect(sunday.getDay()).toBe(0);
    expect(sunday.getDate()).toBe(1);
  });

  it('builds 7 consecutive days starting from the configured week start', () => {
    const days = buildWeekDays(new Date(2026, 2, 4), 1); // Monday-start
    expect(days).toHaveLength(7);
    expect(days[0].getDay()).toBe(1);
    expect(days[6].getDay()).toBe(0);
    for (let i = 1; i < 7; i += 1) {
      expect(days[i].getTime() - days[i - 1].getTime()).toBe(24 * 60 * 60 * 1000);
    }
  });
});

describe('buildRollingWeekEndingOn', () => {
  it('returns 7 consecutive days ending on the given date, regardless of weekday', () => {
    const wed = new Date(2026, 2, 4); // Wednesday
    const days = buildRollingWeekEndingOn(wed);
    expect(days).toHaveLength(7);
    expect(isSameDay(days[6], wed)).toBe(true);
    expect(days[0].getDate()).toBe(26); // Feb 26 2026, 6 days before Mar 4
    for (let i = 1; i < 7; i += 1) {
      expect(days[i].getTime() - days[i - 1].getTime()).toBe(24 * 60 * 60 * 1000);
    }
  });

  it('zeroes out the time component', () => {
    const days = buildRollingWeekEndingOn(new Date(2026, 2, 4, 15, 30));
    for (const d of days) {
      expect(d.getHours()).toBe(0);
      expect(d.getMinutes()).toBe(0);
    }
  });
});

describe('isSameDay', () => {
  it('true for same calendar day, different times', () => {
    expect(isSameDay(new Date(2026, 2, 4, 1), new Date(2026, 2, 4, 23))).toBe(true);
  });

  it('false across a day boundary', () => {
    expect(isSameDay(new Date(2026, 2, 4, 23), new Date(2026, 2, 5, 0))).toBe(false);
  });
});
