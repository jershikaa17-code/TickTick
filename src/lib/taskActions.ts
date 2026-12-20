import { apiFetch } from '@/lib/apiClient';
import type { Task } from '@/lib/repositories/taskRepository';
import type { UpdateTaskInput } from '@/lib/validation/task';

export async function patchTask(taskId: string, input: UpdateTaskInput): Promise<Task> {
  const { task } = await apiFetch<{ task: Task }>(`/api/tasks/${taskId}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
  return task;
}
