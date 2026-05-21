import { z } from 'zod';
import { idSchema } from './common.validator.js';

export const sendNotificationSchema = z.object({
  userId: idSchema.optional().nullable(),
  title: z.string().trim().min(2).max(160),
  message: z.string().trim().min(2).max(1000)
});

export const markNotificationReadSchema = z.object({
  id: idSchema
});

export type SendNotificationInput = z.infer<typeof sendNotificationSchema>;
