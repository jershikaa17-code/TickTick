import { TaskListView } from '@/components/tasks/TaskListView';
import { IconCheckCircle } from '@/components/icons';

export default function CompletedPage() {
  return <TaskListView title="Completed" view="completed" icon={<IconCheckCircle size={18} />} />;
}
