import type Stripe from 'stripe';
import { errorResponse, noContent } from '@/lib/api/response';
import { ServiceUnavailableError, ValidationError } from '@/lib/api/errors';
import { getStripe, isStripeConfigured } from '@/lib/stripe';
import { env } from '@/lib/env';
import {
  setStripeCustomerId,
  updateSubscriptionByCustomerId,
} from '@/lib/repositories/userRepository';
import {
  markWebhookEventProcessed,
  wasWebhookEventProcessed,
} from '@/lib/repositories/billingWebhookRepository';

function planFromStatus(status: Stripe.Subscription.Status): 'free' | 'premium' {
  return status === 'active' || status === 'trialing' ? 'premium' : 'free';
}

function periodEndFromSubscription(subscription: Stripe.Subscription): Date | null {
  const seconds = subscription.items.data[0]?.current_period_end;
  return seconds ? new Date(seconds * 1000) : null;
}

async function syncSubscription(subscription: Stripe.Subscription) {
  const customerId =
    typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id;

  await updateSubscriptionByCustomerId(customerId, {
    stripeSubscriptionId: subscription.id,
    plan: planFromStatus(subscription.status),
    status: subscription.status,
    currentPeriodEnd: periodEndFromSubscription(subscription),
  });
}

export async function POST(req: Request) {
  try {
    if (!isStripeConfigured() || !env.STRIPE_WEBHOOK_SECRET) {
      throw new ServiceUnavailableError('Billing is not configured');
    }

    const signature = req.headers.get('stripe-signature');
    if (!signature) {
      throw new ValidationError('Missing stripe-signature header');
    }

    const payload = await req.text();
    const stripe = getStripe();

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(payload, signature, env.STRIPE_WEBHOOK_SECRET);
    } catch {
      throw new ValidationError('Invalid webhook signature');
    }

    if (await wasWebhookEventProcessed(event.id)) {
      return noContent();
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const customerId =
          typeof session.customer === 'string' ? session.customer : session.customer?.id;
        const userId = session.client_reference_id;
        if (customerId && userId) {
          await setStripeCustomerId(userId, customerId);
        }
        if (typeof session.subscription === 'string') {
          const subscription = await stripe.subscriptions.retrieve(session.subscription);
          await syncSubscription(subscription);
        }
        break;
      }

      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await syncSubscription(subscription);
        break;
      }

      default:
        break;
    }

    await markWebhookEventProcessed(event.id, event.type);
    return noContent();
  } catch (error) {
    return errorResponse(error);
  }
}
