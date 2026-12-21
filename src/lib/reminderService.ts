import { findDueReminders, markReminderDelivered } from '@/lib/repositories/reminderRepository';
import { createNotification } from '@/lib/repositories/notificationRepository';
import { sendEmail } from '@/lib/email';

export async function runOnce(now: Date = new Date()): Promise<{ processed: number; failed: number }> {
  const dueReminders = await findDueReminders(now);

  let processed = 0;
  let failed = 0;

  for (const reminder of dueReminders) {
    try {
      await sendEmail({
        to: reminder.user_email,
        subject: `Reminder: ${reminder.task_title}`,
        html: `<p>This is a reminder for your task: <strong>${reminder.task_title}</strong>.</p>`,
      });
      await markReminderDelivered(reminder.id);
      await createNotification({
        userId: reminder.user_id,
        taskId: reminder.task_id,
        type: 'reminder',
        title: reminder.task_title,
        body: 'Reminder due',
      });
      processed += 1;
    } catch (error) {
      // Left undelivered — will be retried on the next poll.
      console.error(`Failed to deliver reminder ${reminder.id}`, error);
      failed += 1;
    }
  }

  return { processed, failed };
}
