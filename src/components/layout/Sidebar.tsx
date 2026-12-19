import Link from 'next/link';

const smartLists = [
  { href: '/app/today', label: 'Today' },
  { href: '/app/tomorrow', label: 'Tomorrow' },
  { href: '/app/upcoming', label: 'Upcoming' },
  { href: '/app', label: 'All Tasks' },
  { href: '/app/completed', label: 'Completed' },
];

export function Sidebar() {
  return (
    <aside
      className="hidden md:flex md:flex-col shrink-0 border-r"
      style={{
        width: 'var(--sidebar-width)',
        borderColor: 'var(--border)',
        background: 'var(--surface)',
      }}
    >
      <div
        className="flex items-center px-4 font-semibold"
        style={{ height: 'var(--header-height)' }}
      >
        TickTick Clone
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-1">
        <p className="px-2 pt-2 pb-1 text-xs font-medium" style={{ color: 'var(--foreground-muted)' }}>
          Smart Lists
        </p>
        {smartLists.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block rounded-md px-2 py-1.5 text-sm hover:bg-[var(--surface-hover)]"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
