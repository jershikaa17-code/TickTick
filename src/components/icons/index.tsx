import { useId, type SVGProps } from 'react';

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

/**
 * Generic filled "AI" sparkle glyph (a four-point star + a small companion
 * star) — the same widely-used convention as Gemini/Copilot/Notion AI icons,
 * drawn as original path data rather than any one product's specific asset.
 */
export function IconSparkle({ size, ...props }: IconProps) {
  const { style, ...rest } = props;
  const gradientId = `sparkle-gradient-${useId()}`;
  return (
    <svg
      width={size ?? 18}
      height={size ?? 18}
      viewBox="0 0 24 24"
      fill="none"
      style={{ flexShrink: 0, ...style }}
      {...rest}
    >
      <defs>
        <linearGradient id={gradientId} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9FD8FF" />
          <stop offset="100%" stopColor="#3A7BFF" />
        </linearGradient>
      </defs>
      <path
        d="M11 2c0.6 5.5 2.4 7.8 8 9 -5.6 1.2 -7.4 3.5 -8 9 -0.6 -5.5 -2.4 -7.8 -8 -9 5.6 -1.2 7.4 -3.5 8 -9Z"
        fill={`url(#${gradientId})`}
      />
      <path
        d="M19 2c0.2 1.9 0.8 2.7 2.7 3.1 -1.9 0.4 -2.5 1.2 -2.7 3.1 -0.2 -1.9 -0.8 -2.7 -2.7 -3.1 1.9 -0.4 2.5 -1.2 2.7 -3.1Z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
}

/*
 * Filled-silhouette variants used only by the icon rail (IconRail.tsx).
 * TickTick's own rail renders solid single-color glyphs (not stroke
 * outlines) at opacity 0.4/0.6/1 depending on state — these are original
 * path data redrawn to match that rendering convention and general shape
 * language, not extracted from TickTick's assets.
 */

function filledBase(size: number | undefined, props: SVGProps<SVGSVGElement>) {
  const { style, ...rest } = props;
  return {
    width: size ?? 28,
    height: size ?? 28,
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    style: { flexShrink: 0, ...style },
    ...rest,
  };
}

export function IconTasksFill({ size, ...props }: IconProps) {
  return (
    <svg {...filledBase(size, props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.4c5.302 0 9.6 4.298 9.6 9.6s-4.298 9.6-9.6 9.6S2.4 17.302 2.4 12 6.698 2.4 12 2.4Zm0 1.8a7.8 7.8 0 1 0 0 15.6 7.8 7.8 0 0 0 0-15.6Z"
      />
      <path d="M10.2 14.1 8.4 12.3a1 1 0 0 0-1.42 1.41l2.5 2.52a1 1 0 0 0 1.42.01l5.1-5a1 1 0 1 0-1.4-1.43l-4.4 4.3Z" />
    </svg>
  );
}

export function IconCalendarFill({ size, ...props }: IconProps) {
  return (
    <svg {...filledBase(size, props)}>
      <rect x="7" y="2" width="1.8" height="4" rx="0.9" />
      <rect x="15.2" y="2" width="1.8" height="4" rx="0.9" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5Zm2 4.3v8.7c0 .28.22.5.5.5h11a.5.5 0 0 0 .5-.5V9.8Z"
      />
      <rect x="7.3" y="12" width="2.6" height="2.6" rx="0.6" />
      <rect x="10.7" y="12" width="2.6" height="2.6" rx="0.6" />
      <rect x="14.1" y="12" width="2.6" height="2.6" rx="0.6" />
    </svg>
  );
}

export function IconMatrixFill({ size, ...props }: IconProps) {
  return (
    <svg {...filledBase(size, props)}>
      <rect x="3.3" y="3.3" width="8" height="8" rx="2" />
      <rect x="12.7" y="3.3" width="8" height="8" rx="2" />
      <rect x="3.3" y="12.7" width="8" height="8" rx="2" />
      <rect x="12.7" y="12.7" width="8" height="8" rx="2" />
    </svg>
  );
}

export function IconFocusFill({ size, ...props }: IconProps) {
  return (
    <svg {...filledBase(size, props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.4c5.302 0 9.6 4.298 9.6 9.6s-4.298 9.6-9.6 9.6S2.4 17.302 2.4 12 6.698 2.4 12 2.4Zm0 1.9a7.7 7.7 0 1 0 0 15.4 7.7 7.7 0 0 0 0-15.4Z"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 7.1a4.9 4.9 0 1 1 0 9.8 4.9 4.9 0 0 1 0-9.8Zm0 2.2a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4Z"
      />
      <circle cx="12" cy="12" r="1.5" />
    </svg>
  );
}

export function IconHabitFill({ size, ...props }: IconProps) {
  return (
    <svg {...filledBase(size, props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.4c5.302 0 9.6 4.298 9.6 9.6s-4.298 9.6-9.6 9.6S2.4 17.302 2.4 12 6.698 2.4 12 2.4Zm0 1.8a7.8 7.8 0 1 0 0 15.6 7.8 7.8 0 0 0 0-15.6Z"
      />
      <path d="M11 7a1 1 0 0 1 2 0v4.6l3 1.8a1 1 0 1 1-1.02 1.72l-3.48-2.1a1 1 0 0 1-.5-.87Z" />
    </svg>
  );
}

export function IconStatsFill({ size, ...props }: IconProps) {
  return (
    <svg {...filledBase(size, props)}>
      <rect x="4" y="12" width="3.6" height="9" rx="1" />
      <rect x="10.2" y="6.5" width="3.6" height="14.5" rx="1" />
      <rect x="16.4" y="9.5" width="3.6" height="11.5" rx="1" />
    </svg>
  );
}

export function IconSearchFill({ size, ...props }: IconProps) {
  return (
    <svg {...filledBase(size, props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11 3.8a7.2 7.2 0 1 1 0 14.4 7.2 7.2 0 0 1 0-14.4Zm0 2a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4Z"
      />
      <rect
        x="15.3"
        y="16.1"
        width="2"
        height="6.2"
        rx="1"
        transform="rotate(-45 15.3 16.1)"
      />
    </svg>
  );
}

export function IconSyncFill({ size, ...props }: IconProps) {
  return (
    <svg {...filledBase(size, props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 3.6a8.4 8.4 0 0 1 7.6 4.82 1 1 0 1 1-1.81.84A6.4 6.4 0 0 0 12 5.6V8a1 1 0 0 1-1.63.78L6.87 5.9a1 1 0 0 1 0-1.56l3.5-2.9A1 1 0 0 1 12 2.26Z"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 20.4a8.4 8.4 0 0 1-7.6-4.82 1 1 0 1 1 1.81-.84A6.4 6.4 0 0 0 12 18.4V16a1 1 0 0 1 1.63-.78l3.5 2.88a1 1 0 0 1 0 1.56l-3.5 2.9a1 1 0 0 1-1.63-.78Z"
      />
    </svg>
  );
}

export function IconBellFill({ size, ...props }: IconProps) {
  return (
    <svg {...filledBase(size, props)}>
      <path d="M12 2a1 1 0 0 1 1 1v.6a6.6 6.6 0 0 1 5.6 6.52v3.2l1.46 2.45a1 1 0 0 1-.86 1.51H4.8a1 1 0 0 1-.86-1.51L5.4 13.3v-3.2A6.6 6.6 0 0 1 11 3.6V3a1 1 0 0 1 1-1Z" />
      <path d="M9.6 19.4h4.8a2.4 2.4 0 0 1-4.8 0Z" />
    </svg>
  );
}

export function IconSettingsFill({ size, ...props }: IconProps) {
  return (
    <svg {...filledBase(size, props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="m10.6 2.2 2.8 0a1 1 0 0 1 1 .83l.28 1.7a7.5 7.5 0 0 1 1.57.91l1.6-.63a1 1 0 0 1 1.23.42l1.4 2.42a1 1 0 0 1-.24 1.28l-1.35 1.08a7.6 7.6 0 0 1 0 1.78l1.35 1.08a1 1 0 0 1 .24 1.28l-1.4 2.42a1 1 0 0 1-1.23.42l-1.6-.63a7.5 7.5 0 0 1-1.57.91l-.28 1.7a1 1 0 0 1-1 .83h-2.8a1 1 0 0 1-1-.83l-.28-1.7a7.5 7.5 0 0 1-1.57-.91l-1.6.63a1 1 0 0 1-1.23-.42l-1.4-2.42a1 1 0 0 1 .24-1.28l1.35-1.08a7.6 7.6 0 0 1 0-1.78L4.03 8.63a1 1 0 0 1-.24-1.28l1.4-2.42a1 1 0 0 1 1.23-.42l1.6.63a7.5 7.5 0 0 1 1.57-.91l.28-1.7a1 1 0 0 1 1-.83Zm1.4 6.3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"
      />
    </svg>
  );
}

export function IconLogoutFill({ size, ...props }: IconProps) {
  return (
    <svg {...filledBase(size, props)}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.5 3A1.5 1.5 0 0 0 4 4.5v15A1.5 1.5 0 0 0 5.5 21H11a1 1 0 0 0 0-2H6V5h5a1 1 0 0 0 0-2Z"
      />
      <path d="M15.3 7.3a1 1 0 0 1 1.4 0l4 4a1 1 0 0 1 0 1.4l-4 4a1 1 0 0 1-1.4-1.4l2.29-2.3H10a1 1 0 0 1 0-2h7.6l-2.3-2.3a1 1 0 0 1 0-1.4Z" />
    </svg>
  );
}
