const RECURRENCE_RULE_PATTERN = /^FREQ=(DAILY|WEEKLY|MONTHLY|YEARLY)(;INTERVAL=([1-9][0-9]*))?$/;

export type RecurrenceFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

export interface RecurrenceRule {
  freq: RecurrenceFrequency;
  interval: number;
}

export function isValidRecurrenceRule(rule: string): boolean {
  return RECURRENCE_RULE_PATTERN.test(rule);
}

export function parseRecurrenceRule(rule: string): RecurrenceRule {
  const match = RECURRENCE_RULE_PATTERN.exec(rule);
  if (!match) {
    throw new Error(`Invalid recurrence rule: ${rule}`);
  }
  return {
    freq: match[1] as RecurrenceFrequency,
    interval: match[3] ? Number(match[3]) : 1,
  };
}

/**
 * Computes the next occurrence's due date from the date the just-completed
 * occurrence was due, preserving its time-of-day. Falls back to "now" when
 * the completed occurrence had no due date, so the series doesn't stall.
 */
export function computeNextDueDate(
  previousDueDate: Date | null,
  rule: RecurrenceRule,
  now: Date = new Date(),
): Date {
  const base = previousDueDate ?? now;
  const next = new Date(base);

  switch (rule.freq) {
    case 'DAILY':
      next.setUTCDate(next.getUTCDate() + rule.interval);
      break;
    case 'WEEKLY':
      next.setUTCDate(next.getUTCDate() + rule.interval * 7);
      break;
    case 'MONTHLY':
      next.setUTCMonth(next.getUTCMonth() + rule.interval);
      break;
    case 'YEARLY':
      next.setUTCFullYear(next.getUTCFullYear() + rule.interval);
      break;
  }

  return next;
}
