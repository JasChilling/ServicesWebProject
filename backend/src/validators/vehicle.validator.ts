import { z } from 'zod';
import { VehicleStatus } from '../shared/enums/index.js';
import { coordinatesSchema, idSchema } from './common.validator.js';

export const createVehicleSchema = z.object({
  plateNumber: z.string().trim().min(2).max(40),
  type: z.string().trim().min(2).max(80),
  status: z.enum([VehicleStatus.ACTIVE, VehicleStatus.INACTIVE]).optional().default(VehicleStatus.ACTIVE),
  description: z.string().trim().max(500).optional().nullable()
});

export const recordPositionSchema = coordinatesSchema.extend({
  vehicleId: idSchema,
  speed: z.coerce.number().min(0).max(300).default(0)
});

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
export type RecordPositionInput = z.infer<typeof recordPositionSchema>;
