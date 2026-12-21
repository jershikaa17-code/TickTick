import type { SVGProps } from 'react';

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

function base(size: number | undefined, props: SVGProps<SVGSVGElement>) {
  const { style, ...rest } = props;
  return {
    width: size ?? 18,
    height: size ?? 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    style: { flexShrink: 0, ...style },
    ...rest,
  };
}

/** Calendar page with a single bold date number — used for "Today". */
export function IconToday({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <rect x="3.5" y="4.5" width="17" height="16" rx="3" />
      <path d="M3.5 9.5h17" />
      <path d="M8 2.5v3M16 2.5v3" />
      <text
        x="12"
        y="17"
        textAnchor="middle"
        fontSize="8.5"
        stroke="none"
        fill="currentColor"
        fontWeight="600"
        suppressHydrationWarning
      >
        {new Date().getDate()}
      </text>
    </svg>
  );
}

/** Calendar with a short horizontal week bar — used for "Next 7 Days". */
export function IconWeek({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <rect x="3.5" y="4.5" width="17" height="16" rx="3" />
      <path d="M3.5 9.5h17" />
      <path d="M8 2.5v3M16 2.5v3" />
      <path d="M7.5 14h9" strokeWidth="2" />
    </svg>
  );
}

/** Inbox tray — used for "Inbox". */
export function IconInbox({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M3.5 13 6 5.5h12L20.5 13" />
      <path d="M3.5 13v5.5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V13" />
      <path d="M3.5 13h4.8a.6.6 0 0 1 .55.36l.7 1.64a1 1 0 0 0 .92.6h3.06a1 1 0 0 0 .92-.6l.7-1.64a.6.6 0 0 1 .55-.36h4.8" />
    </svg>
  );
}

/** Check mark inside a circle — used for primary task list / "All". */
export function IconCheckCircle({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 12.3l2.2 2.2 4.8-4.8" />
    </svg>
  );
}

/** Full grid calendar — used for Calendar view. */
export function IconCalendarGrid({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <rect x="3.5" y="4.5" width="17" height="16" rx="3" />
      <path d="M3.5 9.5h17" />
      <path d="M8 2.5v3M16 2.5v3" />
      <path d="M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01" strokeWidth="2.2" />
    </svg>
  );
}

/** 2x2 grid — used for the Eisenhower Matrix. */
export function IconMatrix({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="13" y="3.5" width="7.5" height="7.5" rx="1.5" />
      <rect x="3.5" y="13" width="7.5" height="7.5" rx="1.5" />
      <rect x="13" y="13" width="7.5" height="7.5" rx="1.5" />
    </svg>
  );
}

/** Bullseye — used for Pomodoro / Focus. */
export function IconTarget({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Clock — used for Habit Tracker. */
export function IconClock({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

/** Bar chart — used for Statistics. */
export function IconChartBar({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M5 20V11" />
      <path d="M12 20V6" />
      <path d="M19 20v-6" />
      <path d="M3.5 20.5h17" />
    </svg>
  );
}

export function IconSearch({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="M20 20l-4.6-4.6" />
    </svg>
  );
}

export function IconSync({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M4.5 12a7.5 7.5 0 0 1 12.8-5.3L19.5 9" />
      <path d="M19.5 4.5V9H15" />
      <path d="M19.5 12a7.5 7.5 0 0 1-12.8 5.3L4.5 15" />
      <path d="M4.5 19.5V15H9" />
    </svg>
  );
}

export function IconBell({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M6 10a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 14 6 10Z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </svg>
  );
}

export function IconSettings({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 13.5a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.04 1.56V19.4a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87A1.7 1.7 0 0 0 3 12.46H2.9a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.56-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1.04-1.56V.9a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1.04 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V6.5a1.7 1.7 0 0 0 1.56 1.04h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.56 1.04Z" />
    </svg>
  );
}

export function IconLogout({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

/** Three stacked lines — collapses / opens the sidebar. */
export function IconMenu({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M4 6h13M4 12h16M4 18h9" />
    </svg>
  );
}

export function IconSort({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M7 4v16M7 4l-3 3M7 4l3 3" />
      <path d="M17 20V4M17 20l-3-3M17 20l3-3" />
    </svg>
  );
}

export function IconMore({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)} strokeWidth={2.4}>
      <circle cx="5" cy="12" r="1" fill="currentColor" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
      <circle cx="19" cy="12" r="1" fill="currentColor" />
    </svg>
  );
}

export function IconPlus({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconChevronRight({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

export function IconChevronDown({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function IconFlag({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M5 21V4" />
      <path d="M5 4.5h11.5a1 1 0 0 1 .8 1.6l-2.3 3 2.3 3a1 1 0 0 1-.8 1.6H5" />
    </svg>
  );
}

export function IconFolder({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M3.5 6.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5Z" />
    </svg>
  );
}

export function IconTrash({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M4 7h16" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6 7l1 12.5a2 2 0 0 0 2 1.5h6a2 2 0 0 0 2-1.5L18 7" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

export function IconPencil({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export function IconPaperclip({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M21 11.5 12.4 20a4 4 0 0 1-5.7-5.7L15 6a2.7 2.7 0 0 1 3.8 3.8l-8 8a1.3 1.3 0 0 1-1.9-1.9l7-7" />
    </svg>
  );
}

export function IconRepeat({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M17 2l4 4-4 4" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <path d="M7 22l-4-4 4-4" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

export function IconX({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function IconCrown({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M3.5 18.5h17L19.5 8l-4.3 3.3L12 6l-3.2 5.3L4.5 8Z" />
    </svg>
  );
}

export function IconHash({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M9 3.5 7 20.5M17 3.5l-2 17M4 9h16.5M3.5 15H20" />
    </svg>
  );
}

export function IconBookmark({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4-7 4V4.5a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

export function IconReminder({ size, ...props }: IconProps) {
  return (
    <svg {...base(size, props)}>
      <circle cx="12" cy="13" r="7.5" />
      <path d="M12 9.5V13l2.3 1.4" />
      <path d="M8 3.5 5.5 6M16 3.5 18.5 6" />
    </svg>
  );
}
