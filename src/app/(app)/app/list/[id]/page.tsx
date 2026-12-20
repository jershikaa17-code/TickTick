'use client';

import { useParams } from 'next/navigation';
import { TaskListView } from '@/components/tasks/TaskListView';
import { useLists } from '@/lib/hooks/useLists';

export default function ListPage() {
  const { id } = useParams<{ id: string }>();
  const { lists } = useLists();
  const list = lists.find((l) => l.id === id);

  return <TaskListView title={list?.name ?? 'List'} listId={id} />;
}
