import { describe, expect, it } from 'vitest';
import {
  isValidRecurrenceRule,
  parseRecurrenceRule,
  computeNextDueDate,
} from '../recurrence';

describe('isValidRecurrenceRule', () => {
  it('accepts valid frequencies with and without an interval', () => {
    expect(isValidRecurrenceRule('FREQ=DAILY')).toBe(true);
    expect(isValidRecurrenceRule('FREQ=WEEKLY;INTERVAL=2')).toBe(true);
    expect(isValidRecurrenceRule('FREQ=MONTHLY;INTERVAL=1')).toBe(true);
    expect(isValidRecurrenceRule('FREQ=YEARLY')).toBe(true);
  });

  it('rejects malformed or unknown rules', () => {
    expect(isValidRecurrenceRule('DAILY')).toBe(false);
    expect(isValidRecurrenceRule('FREQ=HOURLY')).toBe(false);
    expect(isValidRecurrenceRule('FREQ=DAILY;INTERVAL=0')).toBe(false);
    expect(isValidRecurrenceRule('')).toBe(false);
  });
});

describe('parseRecurrenceRule', () => {
  it('defaults interval to 1 when omitted', () => {
    expect(parseRecurrenceRule('FREQ=DAILY')).toEqual({ freq: 'DAILY', interval: 1 });
  });

  it('parses an explicit interval', () => {
    expect(parseRecurrenceRule('FREQ=WEEKLY;INTERVAL=3')).toEqual({
      freq: 'WEEKLY',
      interval: 3,
    });
  });

  it('throws on an invalid rule', () => {
    expect(() => parseRecurrenceRule('nonsense')).toThrow();
  });
});

describe('computeNextDueDate', () => {
  it('advances daily by the interval', () => {
    const due = new Date('2026-03-10T09:00:00.000Z');
    const next = computeNextDueDate(due, { freq: 'DAILY', interval: 1 });
    expect(next.toISOString()).toBe('2026-03-11T09:00:00.000Z');
  });

  it('advances weekly by interval weeks', () => {
    const due = new Date('2026-03-10T09:00:00.000Z');
    const next = computeNextDueDate(due, { freq: 'WEEKLY', interval: 2 });
    expect(next.toISOString()).toBe('2026-03-24T09:00:00.000Z');
  });

  it('advances monthly and handles month-end rollover', () => {
    // Jan 31 + 1 month: JS Date rolls over to Mar 3 (Feb has 28 days in 2026).
    const due = new Date('2026-01-31T09:00:00.000Z');
    const next = computeNextDueDate(due, { freq: 'MONTHLY', interval: 1 });
    expect(next.toISOString()).toBe('2026-03-03T09:00:00.000Z');
  });

  it('advances yearly', () => {
    const due = new Date('2026-03-10T09:00:00.000Z');
    const next = computeNextDueDate(due, { freq: 'YEARLY', interval: 1 });
    expect(next.toISOString()).toBe('2027-03-10T09:00:00.000Z');
  });

  it('falls back to now when there was no previous due date', () => {
    const now = new Date('2026-03-10T09:00:00.000Z');
    const next = computeNextDueDate(null, { freq: 'DAILY', interval: 1 }, now);
    expect(next.toISOString()).toBe('2026-03-11T09:00:00.000Z');
  });
});
