'use client';

import { Suspense, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { AuthCard, FormError } from '@/components/auth/AuthCard';
import { apiFetch, ApiError } from '@/lib/apiClient';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(undefined);
    setSubmitting(true);

    try {
      await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password }),
      });
      router.push('/login');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <AuthCard title="Invalid link">
        <p className="text-sm" style={{ color: 'var(--foreground-muted)' }}>
          This password reset link is missing a token.
        </p>
        <Link href="/forgot-password" className="mt-4 inline-block text-sm underline">
          Request a new link
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Reset your password">
      <FormError message={error} />
      <form className="space-y-3" onSubmit={handleSubmit}>
        <input
          type="password"
          required
          minLength={8}
          placeholder="New password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border)' }}
        />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          style={{ background: 'var(--color-brand)' }}
        >
          {submitting ? 'Resetting…' : 'Reset password'}
        </button>
      </form>
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
