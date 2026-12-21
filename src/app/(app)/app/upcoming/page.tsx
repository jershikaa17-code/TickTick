import { TaskListView } from '@/components/tasks/TaskListView';
import { IconWeek } from '@/components/icons';

export default function UpcomingPage() {
  return <TaskListView title="Next 7 Days" view="upcoming" icon={<IconWeek size={18} />} />;
}
