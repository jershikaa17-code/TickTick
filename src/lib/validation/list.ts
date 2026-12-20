import { z } from 'zod';

export const createListSchema = z.object({
  name: z.string().trim().min(1).max(200),
  color: z.string().max(50).optional(),
  isFolder: z.boolean().optional(),
  parentListId: z.uuid().optional(),
});

export type CreateListInput = z.infer<typeof createListSchema>;

export const updateListSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    color: z.string().max(50).nullable().optional(),
    parentListId: z.uuid().nullable().optional(),
    sortOrder: z.number().int().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export type UpdateListInput = z.infer<typeof updateListSchema>;
