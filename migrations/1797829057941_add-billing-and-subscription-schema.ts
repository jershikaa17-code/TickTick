import type { ColumnDefinitions, MigrationBuilder } from 'node-pg-migrate';

export const shorthands: ColumnDefinitions | undefined = undefined;

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.addColumns('users', {
    stripe_customer_id: { type: 'text', unique: true },
    stripe_subscription_id: { type: 'text', unique: true },
    subscription_plan: { type: 'text', notNull: true, default: 'free' },
    subscription_status: { type: 'text' },
    subscription_current_period_end: { type: 'timestamptz' },
  });

  // Stripe can redeliver webhook events, and our handler does non-idempotent
  // writes (e.g. setting subscription state), so processed event ids are
  // tracked here to make redelivery a safe no-op.
  pgm.createTable('billing_webhook_events', {
    id: { type: 'text', primaryKey: true },
    type: { type: 'text', notNull: true },
    processed_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  });
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable('billing_webhook_events');
  pgm.dropColumns('users', [
    'stripe_customer_id',
    'stripe_subscription_id',
    'subscription_plan',
    'subscription_status',
    'subscription_current_period_end',
  ]);
}
