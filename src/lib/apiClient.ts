export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const AUTH_EXEMPT_PATHS = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh'];

let refreshInFlight: Promise<boolean> | null = null;

/** Single-flight: concurrent 401s all await the same refresh call. */
function refreshAccessToken(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

async function rawFetch(path: string, init?: RequestInit): Promise<Response> {
  return fetch(path, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let res = await rawFetch(path, init);

  if (res.status === 401 && !AUTH_EXEMPT_PATHS.includes(path)) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      res = await rawFetch(path, init);
    } else if (typeof window !== 'undefined') {
      // Hard redirect (not router.push): this is a plain module, not a
      // component, and a full reload also clears any stale client state.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = '/login';
      // Navigation is async; stop here so callers don't act on a 401 body.
      return new Promise<T>(() => {});
    }
  }

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    const code = body?.error?.code ?? 'UNKNOWN_ERROR';
    const message = body?.error?.message ?? 'Something went wrong';
    throw new ApiError(res.status, code, message);
  }

  return body?.data as T;
}
