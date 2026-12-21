'use client';

import { useMemo, useState } from 'react';
import { useTasks } from '@/lib/hooks/useTasks';
import { QUADRANTS, classifyTask, targetFieldsForQuadrant, type Quadrant } from '@/lib/eisenhower';
import type { Task } from '@/lib/repositories/taskRepository';
import { TaskDetailPanel } from '@/components/tasks/TaskDetailPanel';
import { patchTask } from '@/lib/taskActions';
import { ViewHeader } from '@/components/layout/ViewHeader';
import { IconMatrix } from '@/components/icons';

const QUADRANT_NUMERALS: Record<Quadrant, string> = {
  'urgent-important': 'I',
  'not-urgent-important': 'II',
  'urgent-unimportant': 'III',
  'not-urgent-unimportant': 'IV',
};

export function EisenhowerMatrixView() {
  const { tasks, loading, updateTask, refetch } = useTasks('status=active');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const groups: Record<Quadrant, Task[]> = {
      'urgent-important': [],
      'not-urgent-important': [],
      'urgent-unimportant': [],
      'not-urgent-unimportant': [],
    };
    for (const task of tasks) {
      groups[classifyTask(task)].push(task);
    }
    return groups;
  }, [tasks]);

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;

  async function handleDrop(quadrant: Quadrant) {
    if (!draggingId) return;
    const fields = targetFieldsForQuadrant(quadrant);
    await updateTask(draggingId, fields);
    setDraggingId(null);
  }

  return (
    <div className="flex h-full">
      <div className="flex min-w-0 flex-1 flex-col">
        <ViewHeader icon={<IconMatrix size={18} />} title="Eisenhower Matrix" />

        {loading ? (
          <p style={{ color: 'var(--foreground-muted)' }}>Loading…</p>
        ) : (
          <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-3 overflow-hidden">
            {QUADRANTS.map((q) => (
              <div
                key={q.key}
                className="flex min-h-0 flex-col rounded-md p-3"
                style={{ background: 'var(--surface)' }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(q.key)}
              >
                <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold" style={{ color: q.color }}>
                  <span
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                    style={{ background: q.color }}
                  >
                    {QUADRANT_NUMERALS[q.key]}
                  </span>
                  {q.label}
                </p>
                <div className="flex-1 space-y-1 overflow-y-auto">
                  {grouped[q.key].length === 0 && (
                    <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
                      No tasks
                    </p>
                  )}
                  {grouped[q.key].map((task) => (
                    <button
                      key={task.id}
                      type="button"
                      draggable
                      onDragStart={() => setDraggingId(task.id)}
                      onClick={() => setSelectedTaskId(task.id)}
                      className="block w-full truncate rounded px-2 py-1.5 text-left text-xs"
                      style={{ background: 'var(--background)' }}
                    >
                      {task.title}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedTask && (
        <TaskDetailPanel
          key={selectedTask.id}
          task={selectedTask}
          onClose={() => setSelectedTaskId(null)}
          onSave={async (taskId, input) => {
            await patchTask(taskId, input);
            await refetch();
          }}
          onSubtasksChanged={refetch}
        />
      )}
    </div>
  );
}
