import { describe, expect, it } from 'vitest';
import { classifyTask } from '../eisenhower';
import type { Task } from '@/lib/repositories/taskRepository';

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: 't1',
    user_id: 'u1',
    list_id: 'l1',
    title: 'Task',
    description: null,
    status: 'active',
    priority: 'none',
    due_date: null,
    completed_at: null,
    sort_order: 0,
    created_at: new Date(),
    updated_at: new Date(),
    recurrence_rule: null,
    recurrence_parent_id: null,
    scheduled_start: null,
    scheduled_end: null,
    is_all_day: false,
    ...overrides,
  };
}

describe('classifyTask', () => {
  const now = new Date('2026-03-15T12:00:00.000Z');

  it('high priority + overdue is urgent-important', () => {
    const task = makeTask({ priority: 'high', due_date: new Date('2026-03-10T00:00:00.000Z') });
    expect(classifyTask(task, now)).toBe('urgent-important');
  });

  it('high priority + no due date is not-urgent-important', () => {
    const task = makeTask({ priority: 'high', due_date: null });
    expect(classifyTask(task, now)).toBe('not-urgent-important');
  });

  it('high priority + future due date is not-urgent-important', () => {
    const task = makeTask({ priority: 'high', due_date: new Date('2026-04-01T00:00:00.000Z') });
    expect(classifyTask(task, now)).toBe('not-urgent-important');
  });

  it('low priority + due today is urgent-unimportant', () => {
    const task = makeTask({ priority: 'low', due_date: new Date('2026-03-15T06:00:00.000Z') });
    expect(classifyTask(task, now)).toBe('urgent-unimportant');
  });

  it('no priority + no due date is not-urgent-unimportant', () => {
    const task = makeTask({ priority: 'none', due_date: null });
    expect(classifyTask(task, now)).toBe('not-urgent-unimportant');
  });

  it('medium priority counts as important', () => {
    const task = makeTask({ priority: 'medium', due_date: null });
    expect(classifyTask(task, now)).toBe('not-urgent-important');
  });
});
