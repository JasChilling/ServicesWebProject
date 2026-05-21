import { z } from 'zod';

export const idSchema = z.uuid();

export function validate<T>(schema: z.ZodType<T>, value: unknown): T {
  return schema.parse(value);
}

export const coordinatesSchema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180)
});
