'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AuthCard } from '@/components/auth/AuthCard';
import { apiFetch, ApiError } from '@/lib/apiClient';

function VerifyEmailStatus() {
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const [status, setStatus] = useState<'pending' | 'success' | 'error'>(
    token ? 'pending' : 'error',
  );
  const [message, setMessage] = useState(token ? '' : 'This verification link is missing a token.');

  useEffect(() => {
    if (!token) return;

    apiFetch('/api/auth/verify-email/confirm', {
      method: 'POST',
      body: JSON.stringify({ token }),
    })
      .then(() => setStatus('success'))
      .catch((err) => {
        setStatus('error');
        setMessage(err instanceof ApiError ? err.message : 'Something went wrong');
      });
  }, [token]);

  return (
    <AuthCard title="Email verification">
      {status === 'pending' && <p>Verifying…</p>}
      {status === 'success' && <p>Your email has been verified.</p>}
      {status === 'error' && (
        <p style={{ color: 'var(--color-danger)' }}>{message}</p>
      )}
      <Link href="/app" className="mt-4 inline-block text-sm underline">
        Go to app
      </Link>
    </AuthCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailStatus />
    </Suspense>
  );
}
