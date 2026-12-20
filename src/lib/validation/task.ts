import { z } from 'zod';
import { isValidRecurrenceRule } from '@/lib/recurrence';

export const taskPrioritySchema = z.enum(['none', 'low', 'medium', 'high']);
export const taskStatusSchema = z.enum(['active', 'completed']);

const recurrenceRuleSchema = z
  .string()
  .refine(isValidRecurrenceRule, { message: 'Invalid recurrence rule' });

export const createTaskSchema = z.object({
  listId: z.uuid(),
  title: z.string().trim().min(1).max(500),
  description: z.string().max(10_000).optional(),
  priority: taskPrioritySchema.optional(),
  dueDate: z.iso.datetime().optional(),
  recurrenceRule: recurrenceRuleSchema.optional(),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = z
  .object({
    listId: z.uuid().optional(),
    title: z.string().trim().min(1).max(500).optional(),
    description: z.string().max(10_000).nullable().optional(),
    status: taskStatusSchema.optional(),
    priority: taskPrioritySchema.optional(),
    dueDate: z.iso.datetime().nullable().optional(),
    sortOrder: z.number().int().optional(),
    recurrenceRule: recurrenceRuleSchema.nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

export const rescheduleTaskSchema = z
  .object({
    scheduledStart: z.iso.datetime().nullable(),
    scheduledEnd: z.iso.datetime().nullable(),
    isAllDay: z.boolean().optional(),
  })
  .refine(
    (data) =>
      !data.scheduledStart ||
      !data.scheduledEnd ||
      new Date(data.scheduledEnd) >= new Date(data.scheduledStart),
    { message: 'scheduledEnd must not be before scheduledStart' },
  );

export type RescheduleTaskInput = z.infer<typeof rescheduleTaskSchema>;

export const calendarRangeQuerySchema = z
  .object({
    start: z.iso.datetime(),
    end: z.iso.datetime(),
  })
  .refine((data) => new Date(data.end) > new Date(data.start), {
    message: 'end must be after start',
  });

export type CalendarRangeQuery = z.infer<typeof calendarRangeQuerySchema>;

const SORT_FIELDS = ['created_at', 'due_date', 'priority', 'sort_order', 'title'] as const;

export const smartViewSchema = z.enum(['today', 'tomorrow', 'upcoming', 'all', 'completed']);
export type SmartView = z.infer<typeof smartViewSchema>;

export const listTasksQuerySchema = z.object({
  listId: z.uuid().optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  tag: z.string().trim().min(1).optional(),
  search: z.string().trim().max(200).optional(),
  dueBefore: z.iso.datetime().optional(),
  dueAfter: z.iso.datetime().optional(),
  view: smartViewSchema.optional(),
  tzOffsetMinutes: z.coerce.number().int().min(-840).max(840).default(0),
  upcomingDays: z.coerce.number().int().min(1).max(365).default(7),
  sortBy: z.enum(SORT_FIELDS).default('sort_order'),
  sortDir: z.enum(['asc', 'desc']).default('asc'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});

export type ListTasksQuery = z.infer<typeof listTasksQuerySchema>;
