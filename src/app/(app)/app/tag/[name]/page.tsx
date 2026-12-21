'use client';

import { useParams } from 'next/navigation';
import { TaskListView } from '@/components/tasks/TaskListView';
import { IconHash } from '@/components/icons';

export default function TagPage() {
  const { name } = useParams<{ name: string }>();
  const decoded = decodeURIComponent(name);

  return <TaskListView title={decoded} tag={decoded} icon={<IconHash size={17} />} />;
}
