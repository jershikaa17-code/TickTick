import { withErrorHandling, ok } from '@/lib/api/response';
import { ValidationError, ServiceUnavailableError } from '@/lib/api/errors';
import { requireAuth } from '@/lib/auth/requireAuth';
import { getStripe, isStripeConfigured } from '@/lib/stripe';
import { env } from '@/lib/env';

export const POST = withErrorHandling(async (req) => {
  const user = await requireAuth(req);

  if (!isStripeConfigured()) {
    throw new ServiceUnavailableError('Billing is not configured');
  }
  if (!user.stripe_customer_id) {
    throw new ValidationError('No billing account found for this user');
  }

  const stripe = getStripe();
  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripe_customer_id,
    return_url: `${env.APP_URL}/app/settings`,
  });

  return ok({ url: session.url });
});
