import { describe, expect, it } from 'vitest';
import { todayRange, tomorrowRange, upcomingRange } from '../dateRanges';

describe('todayRange', () => {
  it('returns UTC day boundaries for a UTC user (offset 0)', () => {
    const now = new Date('2026-03-15T10:00:00.000Z');
    const { start, end } = todayRange(now, 0);
    expect(start.toISOString()).toBe('2026-03-15T00:00:00.000Z');
    expect(end.toISOString()).toBe('2026-03-16T00:00:00.000Z');
  });

  it('shifts boundaries forward for a positive offset (e.g. IST, +330)', () => {
    // 10:00 UTC = 15:30 IST, still the same IST calendar day (Mar 15).
    const now = new Date('2026-03-15T10:00:00.000Z');
    const { start, end } = todayRange(now, 330);
    // IST midnight (Mar 15 00:00 IST) = Mar 14 18:30 UTC.
    expect(start.toISOString()).toBe('2026-03-14T18:30:00.000Z');
    expect(end.toISOString()).toBe('2026-03-15T18:30:00.000Z');
  });

  it('crosses the UTC date line correctly for a late-night local time', () => {
    // 23:00 UTC in IST (+330) is 04:30 the NEXT calendar day.
    const now = new Date('2026-03-15T23:00:00.000Z');
    const { start, end } = todayRange(now, 330);
    expect(start.toISOString()).toBe('2026-03-15T18:30:00.000Z');
    expect(end.toISOString()).toBe('2026-03-16T18:30:00.000Z');
  });

  it('handles a negative offset (e.g. US Pacific, -480)', () => {
    // 05:00 UTC is still Mar 14, 21:00 the previous day in PST (-480).
    const now = new Date('2026-03-15T05:00:00.000Z');
    const { start, end } = todayRange(now, -480);
    expect(start.toISOString()).toBe('2026-03-14T08:00:00.000Z');
    expect(end.toISOString()).toBe('2026-03-15T08:00:00.000Z');
  });
});

describe('tomorrowRange', () => {
  it('is exactly one day after todayRange', () => {
    const now = new Date('2026-03-15T10:00:00.000Z');
    const today = todayRange(now, 330);
    const tomorrow = tomorrowRange(now, 330);
    expect(tomorrow.start.toISOString()).toBe(today.end.toISOString());
    expect(tomorrow.end.getTime() - tomorrow.start.getTime()).toBe(24 * 60 * 60 * 1000);
  });
});

describe('upcomingRange', () => {
  it('spans from the start of today to N days later', () => {
    const now = new Date('2026-03-15T10:00:00.000Z');
    const today = todayRange(now, 0);
    const { start, end } = upcomingRange(now, 0, 7);
    expect(start.toISOString()).toBe(today.start.toISOString());
    expect(end.getTime() - start.getTime()).toBe(7 * 24 * 60 * 60 * 1000);
  });
});
