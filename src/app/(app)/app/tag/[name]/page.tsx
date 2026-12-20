'use client';

import { useParams } from 'next/navigation';
import { TaskListView } from '@/components/tasks/TaskListView';

export default function TagPage() {
  const { name } = useParams<{ name: string }>();
  const decoded = decodeURIComponent(name);

  return <TaskListView title={`#${decoded}`} tag={decoded} />;
}
