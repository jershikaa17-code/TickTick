/**
 * Polls for due reminders and sends a notification email for each one.
 * Run continuously in development with `npm run worker:reminders`, or
 * invoke runOnce() from src/lib/reminderService.ts from a scheduled job
 * (cron, etc.) in production instead of this long-running loop.
 */
import { fileURLToPath } from 'node:url';
import { runOnce } from '@/lib/reminderService';

const POLL_INTERVAL_MS = 30_000;

async function main() {
  console.log(`Reminder worker started, polling every ${POLL_INTERVAL_MS / 1000}s.`);

  while (true) {
    try {
      const { processed, failed } = await runOnce();
      if (processed > 0 || failed > 0) {
        console.log(`Reminder tick: ${processed} delivered, ${failed} failed.`);
      }
    } catch (error) {
      console.error('Reminder worker tick failed', error);
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
