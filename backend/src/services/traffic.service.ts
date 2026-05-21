import {
  createZone,
  findZoneById,
  listCongestedZones,
  listZones,
  updateZoneDensity
} from '../models/traffic-zone.model.js';
import { TrafficLevel, type TrafficLevelValue } from '../shared/enums/index.js';
import { notFound } from '../shared/errors.js';
import { emitRealtime } from '../sockets/realtime.js';
import { validate } from '../validators/common.validator.js';
import {
  createTrafficZoneSchema,
  updateTrafficDensitySchema,
  type CreateTrafficZoneInput,
  type UpdateTrafficDensityInput
} from '../validators/traffic.validator.js';

export function classifyDensity(density: number): TrafficLevelValue {
  if (density >= 70) {
    return TrafficLevel.HIGH;
  }

  if (density >= 40) {
    return TrafficLevel.MEDIUM;
  }

  return TrafficLevel.LOW;
}

export async function addTrafficZone(input: CreateTrafficZoneInput) {
  const data = validate(createTrafficZoneSchema, input);
  const zone = await createZone({
    ...data,
    level: classifyDensity(data.density)
  });

  emitRealtime('traffic:zone-updated', zone);
  return zone;
}

export async function getTrafficZones() {
  return listZones();
}

export async function getCongestedZones() {
  return listCongestedZones();
}

export async function measureTrafficDensity(input: UpdateTrafficDensityInput) {
  const data = validate(updateTrafficDensitySchema, input);
  const existing = await findZoneById(data.zoneId);

  if (!existing) {
    throw notFound('Traffic zone');
  }

  const zone = await updateZoneDensity(data.zoneId, data.density, classifyDensity(data.density));

  if (!zone) {
    throw notFound('Traffic zone');
  }

  emitRealtime('traffic:zone-updated', zone);
  return zone;
}
