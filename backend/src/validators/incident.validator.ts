import { z } from 'zod';
import { IncidentStatus, IncidentType } from '../shared/enums/index.js';
import { coordinatesSchema, idSchema } from './common.validator.js';

export const createIncidentSchema = coordinatesSchema.extend({
  title: z.string().trim().min(3).max(160),
  type: z.enum([
    IncidentType.ACCIDENT,
    IncidentType.ROADWORK,
    IncidentType.ROAD_CLOSED,
    IncidentType.TRAFFIC_JAM
  ]),
  description: z.string().trim().max(1000).optional().nullable(),
  zoneId: idSchema.optional().nullable()
});

export const updateIncidentStatusSchema = z.object({
  id: idSchema,
  status: z.enum([
    IncidentStatus.REPORTED,
    IncidentStatus.IN_PROGRESS,
    IncidentStatus.RESOLVED
  ])
});

export type CreateIncidentInput = z.infer<typeof createIncidentSchema>;
export type UpdateIncidentStatusInput = z.infer<typeof updateIncidentStatusSchema>;
