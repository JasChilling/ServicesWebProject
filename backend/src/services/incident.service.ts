import {
  createIncident,
  listIncidents,
  updateIncidentStatus as updateStatus
} from '../models/incident.model.js';
import { notFound } from '../shared/errors.js';
import { emitRealtime } from '../sockets/realtime.js';
import { validate } from '../validators/common.validator.js';
import {
  createIncidentSchema,
  updateIncidentStatusSchema,
  type CreateIncidentInput,
  type UpdateIncidentStatusInput
} from '../validators/incident.validator.js';
import { sendNotification } from './notification.service.js';

export async function declareIncident(input: CreateIncidentInput, reportedBy: string) {
  const data = validate(createIncidentSchema, input);
  const incident = await createIncident({
    ...data,
    reportedBy
  });

  await sendNotification({
    title: `Incident: ${incident.title}`,
    message: `New ${incident.type.toLowerCase()} reported.`
  });

  emitRealtime('incident:changed', incident);
  return incident;
}

export async function getIncidents(filters: {
  status?: string | null;
  type?: string | null;
}) {
  return listIncidents(filters as never);
}

export async function changeIncidentStatus(input: UpdateIncidentStatusInput) {
  const data = validate(updateIncidentStatusSchema, input);
  const incident = await updateStatus(data.id, data.status);

  if (!incident) {
    throw notFound('Incident');
  }

  await sendNotification({
    title: `Incident updated: ${incident.title}`,
    message: `Status changed to ${incident.status}.`
  });

  emitRealtime('incident:changed', incident);
  return incident;
}
