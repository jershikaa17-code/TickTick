import { z } from 'zod';

export const createSubtaskSchema = z.object({
  title: z.string().trim().min(1).max(500),
});

export type CreateSubtaskInput = z.infer<typeof createSubtaskSchema>;

export const updateSubtaskSchema = z
  .object({
    title: z.string().trim().min(1).max(500).optional(),
    isCompleted: z.boolean().optional(),
    sortOrder: z.number().int().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export type UpdateSubtaskInput = z.infer<typeof updateSubtaskSchema>;
