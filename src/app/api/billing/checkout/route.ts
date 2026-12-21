import { withErrorHandling, ok } from '@/lib/api/response';
import { ConflictError, ServiceUnavailableError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { getStripe, isStripeConfigured } from '@/lib/stripe';
import { setStripeCustomerId } from '@/lib/repositories/userRepository';
import { env } from '@/lib/env';

export const POST = withErrorHandling(async (req) => {
  const user = await requireAuth(req);

  if (!isStripeConfigured()) {
    throw new ServiceUnavailableError('Billing is not configured');
  }

  if (user.subscription_status === 'active' || user.subscription_status === 'trialing') {
    throw new ConflictError('You already have an active subscription');
  }

  const stripe = getStripe();

  let customerId = user.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      name: user.name,
      metadata: { userId: user.id },
    });
    customerId = customer.id;
    await setStripeCustomerId(user.id, customerId);
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: customerId,
    client_reference_id: user.id,
    line_items: [{ price: env.STRIPE_PRICE_ID, quantity: 1 }],
    success_url: `${env.APP_URL}/app/settings?checkout=success`,
    cancel_url: `${env.APP_URL}/app/settings?checkout=cancel`,
  });

  return ok({ url: session.url });
});
