'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AuthCard, FormError } from '@/components/auth/AuthCard';
import { apiFetch, ApiError } from '@/lib/apiClient';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(undefined);
    setSubmitting(true);

    try {
      await apiFetch('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <AuthCard title="Check your email">
        <p className="text-sm" style={{ color: 'var(--foreground-muted)' }}>
          If an account exists for {email}, a password reset link has been sent.
        </p>
        <Link href="/login" className="mt-4 inline-block text-sm underline">
          Back to login
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Forgot password">
      <FormError message={error} />
      <form className="space-y-3" onSubmit={handleSubmit}>
        <input
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border)' }}
        />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          style={{ background: 'var(--color-brand)' }}
        >
          {submitting ? 'Sending…' : 'Send reset link'}
        </button>
      </form>
      <Link href="/login" className="mt-4 inline-block text-sm underline">
        Back to login
      </Link>
    </AuthCard>
  );
}
