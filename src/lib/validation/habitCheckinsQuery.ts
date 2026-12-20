import { z } from 'zod';

export const habitCheckinsQuerySchema = z.object({
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type HabitCheckinsQuery = z.infer<typeof habitCheckinsQuerySchema>;
