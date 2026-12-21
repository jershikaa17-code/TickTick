import Stripe from 'stripe';
import { env } from './env';

let client: Stripe | null = null;

/**
 * Lazily constructed so routes that don't touch billing (most of the app)
 * never require Stripe to be configured — mirrors the local/remote fallback
 * in lib/storage.ts.
 */
export function getStripe(): Stripe {
  if (!env.STRIPE_SECRET_KEY) {
    throw new Error('Stripe is not configured (missing STRIPE_SECRET_KEY)');
  }
  if (!client) {
    client = new Stripe(env.STRIPE_SECRET_KEY);
  }
  return client;
}

export function isStripeConfigured(): boolean {
  return Boolean(env.STRIPE_SECRET_KEY && env.STRIPE_PRICE_ID);
}
