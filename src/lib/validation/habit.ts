import { z } from 'zod';

export const createHabitSchema = z.object({
  name: z.string().trim().min(1).max(200),
  icon: z.string().max(10).optional(),
  color: z.string().max(50).optional(),
  frequency: z.enum(['daily', 'weekly']).optional(),
  goalPerPeriod: z.number().int().min(1).max(999).optional(),
  section: z.string().trim().max(100).optional(),
});

export type CreateHabitInput = z.infer<typeof createHabitSchema>;

export const updateHabitSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    icon: z.string().max(10).optional(),
    color: z.string().max(50).nullable().optional(),
    frequency: z.enum(['daily', 'weekly']).optional(),
    goalPerPeriod: z.number().int().min(1).max(999).optional(),
    section: z.string().trim().max(100).optional(),
    archived: z.boolean().optional(),
    sortOrder: z.number().int().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export type UpdateHabitInput = z.infer<typeof updateHabitSchema>;

export const checkinSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
});

export type CheckinInput = z.infer<typeof checkinSchema>;
