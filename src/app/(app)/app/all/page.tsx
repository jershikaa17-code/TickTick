import { TaskListView } from '@/components/tasks/TaskListView';
import { IconCheckCircle } from '@/components/icons';

export default function AllTasksPage() {
  return <TaskListView title="All Tasks" view="all" icon={<IconCheckCircle size={18} />} />;
}
