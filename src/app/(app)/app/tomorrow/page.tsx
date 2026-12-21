import { TaskListView } from '@/components/tasks/TaskListView';
import { IconToday } from '@/components/icons';

export default function TomorrowPage() {
  return <TaskListView title="Tomorrow" view="tomorrow" icon={<IconToday size={18} />} />;
}
