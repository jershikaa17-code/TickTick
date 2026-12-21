'use client';

import { TaskListView } from '@/components/tasks/TaskListView';
import { useLists } from '@/lib/hooks/useLists';
import { IconInbox } from '@/components/icons';

export default function InboxPage() {
  const { lists } = useLists();
  const inboxList = lists.find((l) => l.name === 'Inbox' && !l.is_folder);
  const listId = inboxList?.id ?? lists.find((l) => !l.is_folder)?.id;

  return <TaskListView title="Inbox" listId={listId} icon={<IconInbox size={18} />} />;
}
