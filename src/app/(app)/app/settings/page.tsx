'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useCurrentUser } from '@/lib/hooks/useCurrentUser';
import { apiFetch, ApiError } from '@/lib/apiClient';
import { FormError } from '@/components/auth/AuthCard';
import { ViewHeader } from '@/components/layout/ViewHeader';
import { IconSettings, IconCrown } from '@/components/icons';
import type { PublicUser } from '@/lib/repositories/userRepository';

export default function SettingsPage() {
  const { user, loading, setUser } = useCurrentUser();

  if (loading) return <p>Loading…</p>;
  if (!user) return <p>You need to be logged in to view this page.</p>;

  return (
    <div className="max-w-md">
      <ViewHeader icon={<IconSettings size={18} />} title="Settings" />
      <div className="space-y-8 pt-2">
        <PremiumSection user={user} />
        <ProfileSection name={user.name} onUpdated={(name) => setUser({ ...user, name })} />
        <PasswordSection />
      </div>
    </div>
  );
}

function PremiumSection({ user }: { user: PublicUser }) {
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const isPremium = user.subscription_plan === 'premium';

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkout') === 'cancel') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the redirect URL's query string after a Stripe Checkout cancel
      setError('Checkout was canceled.');
    }
  }, []);

  async function handleUpgrade() {
    setError(undefined);
    setSubmitting(true);
    try {
      const { url } = await apiFetch<{ url: string }>('/api/billing/checkout', { method: 'POST' });
      window.location.href = url;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong');
      setSubmitting(false);
    }
  }

  async function handleManageBilling() {
    setError(undefined);
    setSubmitting(true);
    try {
      const { url } = await apiFetch<{ url: string }>('/api/billing/portal', { method: 'POST' });
      window.location.href = url;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong');
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h2 className="mb-2 text-sm font-medium">Premium</h2>
      <FormError message={error} />
      <div
        className="flex items-center justify-between rounded-lg p-3"
        style={{ background: 'var(--surface)' }}
      >
        <div className="flex items-center gap-2">
          <IconCrown size={16} style={{ color: 'var(--color-premium)' }} />
          <div>
            <p className="text-sm font-medium">{isPremium ? 'Premium plan' : 'Free plan'}</p>
            {isPremium && user.subscription_current_period_end && (
              <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
                Renews {new Date(user.subscription_current_period_end).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
        <button
          type="button"
          disabled={submitting}
          onClick={isPremium ? handleManageBilling : handleUpgrade}
          className="rounded-md px-3 py-1.5 text-xs font-medium text-white disabled:opacity-60"
          style={{ background: 'var(--color-premium)' }}
        >
          {isPremium ? 'Manage billing' : 'Upgrade'}
        </button>
      </div>
    </section>
  );
}

function ProfileSection({
  name: initialName,
  onUpdated,
}: {
  name: string;
  onUpdated: (name: string) => void;
}) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(undefined);
    setSuccess(false);
    setSubmitting(true);

    try {
      await apiFetch('/api/auth/me', { method: 'PATCH', body: JSON.stringify({ name }) });
      onUpdated(name);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h2 className="mb-2 text-sm font-medium">Profile</h2>
      <FormError message={error} />
      {success && <p className="mb-3 text-sm" style={{ color: 'var(--color-success)' }}>Saved.</p>}
      <form className="space-y-3" onSubmit={handleSubmit}>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border)' }}
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          style={{ background: 'var(--color-brand)' }}
        >
          Save
        </button>
      </form>
    </section>
  );
}

function PasswordSection() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(undefined);
    setSuccess(false);
    setSubmitting(true);

    try {
      await apiFetch('/api/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setSuccess(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <h2 className="mb-2 text-sm font-medium">Change password</h2>
      <FormError message={error} />
      {success && (
        <p className="mb-3 text-sm" style={{ color: 'var(--color-success)' }}>
          Password changed.
        </p>
      )}
      <form className="space-y-3" onSubmit={handleSubmit}>
        <input
          type="password"
          required
          placeholder="Current password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border)' }}
        />
        <input
          type="password"
          required
          minLength={8}
          placeholder="New password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm"
          style={{ borderColor: 'var(--border)' }}
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          style={{ background: 'var(--color-brand)' }}
        >
          Change password
        </button>
      </form>
    </section>
  );
}
