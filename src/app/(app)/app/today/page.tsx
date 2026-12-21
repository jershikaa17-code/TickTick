import { TaskListView } from '@/components/tasks/TaskListView';
import { IconToday } from '@/components/icons';

export default function TodayPage() {
  return <TaskListView title="Today" view="today" icon={<IconToday size={18} />} />;
}
