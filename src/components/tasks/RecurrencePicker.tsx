'use client';

export type RecurrenceFreqOption = '' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

const FREQ_LABELS: Record<Exclude<RecurrenceFreqOption, ''>, string> = {
  DAILY: 'Daily',
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
  YEARLY: 'Yearly',
};

interface RecurrencePickerProps {
  freq: RecurrenceFreqOption;
  interval: number;
  onChange: (freq: RecurrenceFreqOption, interval: number) => void;
}

export function RecurrencePicker({ freq, interval, onChange }: RecurrencePickerProps) {
  return (
    <div>
      <label className="mb-1 block text-xs" style={{ color: 'var(--foreground-muted)' }}>
        Repeat
      </label>
      <div className="flex items-center gap-2">
        <select
          value={freq}
          onChange={(e) => onChange(e.target.value as RecurrenceFreqOption, interval)}
          className="flex-1 rounded-md border px-2 py-1 text-sm"
          style={{ borderColor: 'var(--border)' }}
        >
          <option value="">Never</option>
          {Object.entries(FREQ_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {freq && (
          <>
            <span className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
              every
            </span>
            <input
              type="number"
              min={1}
              value={interval}
              onChange={(e) => onChange(freq, Math.max(1, Number(e.target.value) || 1))}
              className="w-14 rounded-md border px-2 py-1 text-sm"
              style={{ borderColor: 'var(--border)' }}
            />
          </>
        )}
      </div>
    </div>
  );
}
