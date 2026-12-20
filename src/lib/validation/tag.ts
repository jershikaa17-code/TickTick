import { z } from 'zod';

export const createTagSchema = z.object({
  name: z.string().trim().min(1).max(100),
  color: z.string().max(50).optional(),
});

export type CreateTagInput = z.infer<typeof createTagSchema>;

export const attachTagSchema = z.object({
  tagId: z.uuid(),
});

export type AttachTagInput = z.infer<typeof attachTagSchema>;
