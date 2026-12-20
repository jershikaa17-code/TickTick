'use client';

export function Header() {
  return (
    <header
      className="flex items-center px-5"
      style={{ height: 'var(--header-height)', background: 'var(--background)' }}
    >
      <input
        type="text"
        placeholder="Search"
        className="w-64 rounded-md border-0 px-3 py-1.5 text-sm outline-none"
        style={{ background: 'var(--surface)' }}
      />
    </header>
  );
}
