import { z } from 'zod';

export const startPomodoroSchema = z.object({
  taskId: z.uuid().optional(),
  startedAt: z.iso.datetime().optional(),
});

export type StartPomodoroInput = z.infer<typeof startPomodoroSchema>;

export const completePomodoroSchema = z.object({
  endedAt: z.iso.datetime().optional(),
});

export type CompletePomodoroInput = z.infer<typeof completePomodoroSchema>;
