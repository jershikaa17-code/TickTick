export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm rounded-lg border p-6" style={{ borderColor: 'var(--border)' }}>
        <h1 className="mb-4 text-lg font-semibold">Log in</h1>
        <form className="space-y-3">
          <input
            type="email"
            placeholder="Email"
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: 'var(--border)' }}
          />
          <input
            type="password"
            placeholder="Password"
            className="w-full rounded-md border px-3 py-2 text-sm"
            style={{ borderColor: 'var(--border)' }}
          />
          <button
            type="submit"
            className="w-full rounded-md px-3 py-2 text-sm font-medium text-white"
            style={{ background: 'var(--color-brand)' }}
          >
            Log in
          </button>
        </form>
      </div>
    </div>
  );
}
