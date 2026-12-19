'use client';

import { useState } from 'react';
import type { Task } from '@/lib/repositories/taskRepository';
import { useTasks } from '@/lib/hooks/useTasks';
import { useLists } from '@/lib/hooks/useLists';
import { AddTaskInput } from './AddTaskInput';
import { TaskItem } from './TaskItem';
import { TaskDetailPanel } from './TaskDetailPanel';

export function TaskListView({ title, queryString = '' }: { title: string; queryString?: string }) {
  const { tasks, loading, error, addTask, updateTask, removeTask } = useTasks(queryString);
  const { defaultListId } = useLists();
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  async function handleAdd(taskTitle: string) {
    if (!defaultListId) return;
    await addTask({ listId: defaultListId, title: taskTitle });
  }

  async function handleToggleComplete(task: Task) {
    await updateTask(task.id, { status: task.status === 'completed' ? 'active' : 'completed' });
  }

  async function handleDelete(task: Task) {
    await removeTask(task.id);
    if (selectedTaskId === task.id) setSelectedTaskId(null);
  }

  return (
    <div className="flex h-full">
      <div className="flex-1 min-w-0">
        <h1 className="mb-4 text-xl font-semibold">{title}</h1>
        <AddTaskInput onAdd={handleAdd} />

        {loading && <p style={{ color: 'var(--foreground-muted)' }}>Loading…</p>}
        {error && <p style={{ color: 'var(--color-danger)' }}>{error}</p>}
        {!loading && !error && tasks.length === 0 && (
          <p style={{ color: 'var(--foreground-muted)' }}>No tasks yet.</p>
        )}

        <div className="space-y-2">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggleComplete={handleToggleComplete}
              onSelect={(t) => setSelectedTaskId(t.id)}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>

      {selectedTask && (
        <TaskDetailPanel
          key={selectedTask.id}
          task={selectedTask}
          onClose={() => setSelectedTaskId(null)}
          onSave={updateTask}
        />
      )}
    </div>
  );
}
