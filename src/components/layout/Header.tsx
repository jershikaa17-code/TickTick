export function Header() {
  return (
    <header
      className="flex items-center justify-between border-b px-4"
      style={{
        height: 'var(--header-height)',
        borderColor: 'var(--border)',
        background: 'var(--background)',
      }}
    >
      <div className="text-sm" style={{ color: 'var(--foreground-muted)' }}>
        Search tasks…
      </div>
      <div className="text-sm">Account</div>
    </header>
  );
}
