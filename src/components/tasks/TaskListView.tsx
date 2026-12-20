'use client';

import { useMemo, useState } from 'react';
import type { Task } from '@/lib/repositories/taskRepository';
import type { SmartView } from '@/lib/validation/task';
import { useTasks } from '@/lib/hooks/useTasks';
import { useLists } from '@/lib/hooks/useLists';
import { getTzOffsetMinutes } from '@/lib/tz';
import { AddTaskInput } from './AddTaskInput';
import { TaskItem } from './TaskItem';
import { TaskDetailPanel } from './TaskDetailPanel';
import { TaskFilterBar, type SortBy } from './TaskFilterBar';

interface TaskListViewProps {
  title: string;
  view?: SmartView;
  listId?: string;
  tag?: string;
}

export function TaskListView({ title, view, listId, tag }: TaskListViewProps) {
  const [priority, setPriority] = useState<Task['priority'] | ''>('');
  const [sortBy, setSortBy] = useState<SortBy>('sort_order');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (view) {
      params.set('view', view);
      params.set('tzOffsetMinutes', String(getTzOffsetMinutes()));
    }
    if (priority) params.set('priority', priority);
    if (listId) params.set('listId', listId);
    if (tag) params.set('tag', tag);
    params.set('sortBy', sortBy);
    params.set('sortDir', sortDir);
    return params.toString();
  }, [view, priority, listId, tag, sortBy, sortDir]);

  const { tasks, loading, error, addTask, updateTask, removeTask, refetch } = useTasks(queryString);
  const { defaultListId } = useLists();
  const targetListId = listId ?? defaultListId;
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  async function handleAdd(taskTitle: string) {
    if (!targetListId) return;
    await addTask({ listId: targetListId, title: taskTitle });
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
      <div className="min-w-0 flex-1 max-w-2xl">
        <h1 className="mb-3 text-lg font-bold">{title}</h1>
        {view !== 'completed' && <AddTaskInput onAdd={handleAdd} />}
        <TaskFilterBar
          priority={priority}
          onPriorityChange={setPriority}
          sortBy={sortBy}
          sortDir={sortDir}
          onSortChange={(by, dir) => {
            setSortBy(by);
            setSortDir(dir);
          }}
        />

        {loading && <p style={{ color: 'var(--foreground-muted)' }}>Loading…</p>}
        {error && <p style={{ color: 'var(--color-danger)' }}>{error}</p>}
        {!loading && !error && tasks.length === 0 && (
          <p className="px-2 py-1 text-sm" style={{ color: 'var(--foreground-muted)' }}>
            No tasks
          </p>
        )}

        <div>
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
          onSubtasksChanged={refetch}
        />
      )}
    </div>
  );
}
