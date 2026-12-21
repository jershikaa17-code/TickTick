import { beforeEach, describe, expect, it } from 'vitest';
import { POST as register } from '@/app/api/auth/register/route';
import { POST as checkout } from '../checkout/route';
import { POST as portal } from '../portal/route';
import { POST as webhook } from '../webhook/route';
import { resetDb, extractSetCookie, cookieHeader } from '@/test/db';
import {
  findUserByEmail,
  setStripeCustomerId,
  updateSubscriptionByCustomerId,
} from '@/lib/repositories/userRepository';
import {
  markWebhookEventProcessed,
  wasWebhookEventProcessed,
} from '@/lib/repositories/billingWebhookRepository';

const BASE_URL = 'http://localhost';

async function registerUser(email: string) {
  const res = await register(
    new Request(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name: 'Test User', password: 'password123' }),
    }),
  );
  const accessToken = extractSetCookie(res, 'access_token')!;
  return { accessToken };
}

function authedRequest(path: string, accessToken: string, init?: RequestInit) {
  return new Request(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      cookie: cookieHeader({ access_token: accessToken }),
      ...init?.headers,
    },
  });
}

beforeEach(async () => {
  await resetDb();
});

// Stripe is deliberately left unconfigured in the test environment (no live
// account to call out to), so these cover the routes' guard clauses. The
// subscription state machine itself is covered directly against the
// repository below, independent of Stripe's API.
describe('billing routes without Stripe configured', () => {
  it('checkout responds 503 when Stripe is not configured', async () => {
    const { accessToken } = await registerUser('alice@example.com');
    const res = await checkout(authedRequest('/api/billing/checkout', accessToken, { method: 'POST' }));
    expect(res.status).toBe(503);
  });

  it('portal responds 503 when Stripe is not configured', async () => {
    const { accessToken } = await registerUser('bob@example.com');
    const res = await portal(authedRequest('/api/billing/portal', accessToken, { method: 'POST' }));
    expect(res.status).toBe(503);
  });

  it('webhook responds 503 when Stripe is not configured', async () => {
    const res = await webhook(
      new Request(`${BASE_URL}/api/billing/webhook`, {
        method: 'POST',
        headers: { 'stripe-signature': 'test' },
        body: '{}',
      }),
    );
    expect(res.status).toBe(503);
  });

  it('checkout requires authentication', async () => {
    const res = await checkout(new Request(`${BASE_URL}/api/billing/checkout`, { method: 'POST' }));
    expect(res.status).toBe(401);
  });
});

describe('subscription state persistence', () => {
  it('links a Stripe customer id and activates a subscription', async () => {
    await registerUser('carol@example.com');
    const user = await findUserByEmail('carol@example.com');
    expect(user).not.toBeNull();
    expect(user!.subscription_plan).toBe('free');

    await setStripeCustomerId(user!.id, 'cus_test_123');

    const updated = await updateSubscriptionByCustomerId('cus_test_123', {
      stripeSubscriptionId: 'sub_test_123',
      plan: 'premium',
      status: 'active',
      currentPeriodEnd: new Date('2030-01-01T00:00:00Z'),
    });

    expect(updated?.subscription_plan).toBe('premium');
    expect(updated?.subscription_status).toBe('active');
    expect(updated?.stripe_subscription_id).toBe('sub_test_123');
  });

  it('downgrades a user back to free when their subscription is canceled', async () => {
    await registerUser('dave@example.com');
    const user = await findUserByEmail('dave@example.com');
    await setStripeCustomerId(user!.id, 'cus_test_456');
    await updateSubscriptionByCustomerId('cus_test_456', {
      stripeSubscriptionId: 'sub_test_456',
      plan: 'premium',
      status: 'active',
      currentPeriodEnd: new Date('2030-01-01T00:00:00Z'),
    });

    const canceled = await updateSubscriptionByCustomerId('cus_test_456', {
      stripeSubscriptionId: 'sub_test_456',
      plan: 'free',
      status: 'canceled',
      currentPeriodEnd: null,
    });

    expect(canceled?.subscription_plan).toBe('free');
    expect(canceled?.subscription_status).toBe('canceled');
  });
});

describe('billing webhook idempotency', () => {
  it('only records a webhook event once', async () => {
    expect(await wasWebhookEventProcessed('evt_test_1')).toBe(false);
    await markWebhookEventProcessed('evt_test_1', 'customer.subscription.updated');
    expect(await wasWebhookEventProcessed('evt_test_1')).toBe(true);
    await expect(markWebhookEventProcessed('evt_test_1', 'customer.subscription.updated')).resolves.not.toThrow();
  });
});
