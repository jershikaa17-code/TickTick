'use client';

import { useParams } from 'next/navigation';
import { TaskListView } from '@/components/tasks/TaskListView';
import { useLists } from '@/lib/hooks/useLists';
import { IconFolder } from '@/components/icons';

export default function ListPage() {
  const { id } = useParams<{ id: string }>();
  const { lists } = useLists();
  const list = lists.find((l) => l.id === id);

  return (
    <TaskListView
      title={list?.name ?? 'List'}
      listId={id}
      icon={<IconFolder size={18} style={{ color: list?.color ?? 'var(--foreground-muted)' }} />}
    />
  );
}
