import { describe, expect, it } from 'vitest';
import { computeCurrentStreak, computeLongestStreak } from '../habitStreak';

describe('computeCurrentStreak', () => {
  const today = new Date('2026-03-15T10:00:00.000Z');

  it('counts consecutive days ending today', () => {
    const dates = ['2026-03-13', '2026-03-14', '2026-03-15'];
    expect(computeCurrentStreak(dates, today)).toBe(3);
  });

  it('still counts the streak if today has no check-in yet (counts from yesterday)', () => {
    const dates = ['2026-03-13', '2026-03-14'];
    expect(computeCurrentStreak(dates, today)).toBe(2);
  });

  it('resets to 0 after a gap of more than one day', () => {
    const dates = ['2026-03-10', '2026-03-11'];
    expect(computeCurrentStreak(dates, today)).toBe(0);
  });

  it('returns 0 for no check-ins', () => {
    expect(computeCurrentStreak([], today)).toBe(0);
  });
});

describe('computeLongestStreak', () => {
  it('finds the longest run across gaps', () => {
    const dates = ['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-10', '2026-01-11'];
    expect(computeLongestStreak(dates)).toBe(3);
  });

  it('handles unsorted input', () => {
    const dates = ['2026-01-03', '2026-01-01', '2026-01-02'];
    expect(computeLongestStreak(dates)).toBe(3);
  });

  it('returns 0 for no check-ins', () => {
    expect(computeLongestStreak([])).toBe(0);
  });

  it('returns 1 for a single check-in', () => {
    expect(computeLongestStreak(['2026-01-01'])).toBe(1);
  });
});
