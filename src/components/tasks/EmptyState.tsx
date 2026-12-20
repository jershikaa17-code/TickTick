interface EmptyStateProps {
  title: string;
  subtitle: string;
}

export function EmptyState({ title, subtitle }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden>
        <rect x="12" y="30" width="48" height="30" rx="4" fill="var(--surface)" />
        <path
          d="M12 34 L30 48 Q33 50 36 50 Q39 50 42 48 L60 34"
          stroke="var(--border)"
          strokeWidth="2"
          fill="none"
        />
        <circle cx="54" cy="18" r="3" fill="var(--color-brand)" opacity="0.5" />
        <circle cx="16" cy="22" r="2" fill="var(--color-premium)" opacity="0.5" />
      </svg>
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
        {subtitle}
      </p>
    </div>
  );
}
