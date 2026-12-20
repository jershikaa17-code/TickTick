import { NextResponse } from 'next/server';
import { withErrorHandling } from '@/lib/api/response';
import { requireAuth } from '@/lib/auth/requireAuth';
import { findAllScheduledTasks } from '@/lib/repositories/taskRepository';
import { buildIcsFeed } from '@/lib/ics';

export const GET = withErrorHandling(async (req) => {
  const user = await requireAuth(req);
  const tasks = await findAllScheduledTasks(user.id);
  const ics = buildIcsFeed(tasks);

  return new NextResponse(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="ticktick-clone.ics"',
    },
  });
});
