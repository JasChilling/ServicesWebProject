import { z } from 'zod';
import { coordinatesSchema, idSchema } from './common.validator.js';

export const createTrafficZoneSchema = coordinatesSchema.extend({
  name: z.string().trim().min(2).max(120),
  radiusMeters: z.coerce.number().int().positive().max(10000),
  density: z.coerce.number().int().min(0).max(100).default(0)
});

export const updateTrafficDensitySchema = z.object({
  zoneId: idSchema,
  density: z.coerce.number().int().min(0).max(100)
});

export type CreateTrafficZoneInput = z.infer<typeof createTrafficZoneSchema>;
export type UpdateTrafficDensityInput = z.infer<typeof updateTrafficDensitySchema>;
