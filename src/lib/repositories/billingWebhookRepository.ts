import { query } from '@/lib/db';

export async function wasWebhookEventProcessed(eventId: string): Promise<boolean> {
  const result = await query('SELECT 1 FROM billing_webhook_events WHERE id = $1', [eventId]);
  return result.rows.length > 0;
}

export async function markWebhookEventProcessed(eventId: string, type: string): Promise<void> {
  await query(
    `INSERT INTO billing_webhook_events (id, type) VALUES ($1, $2)
     ON CONFLICT (id) DO NOTHING`,
    [eventId, type],
  );
}
