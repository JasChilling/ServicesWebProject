import { prisma } from '../db/prisma.js';
import type { IncidentStatusValue, IncidentTypeValue } from '../shared/enums/index.js';

export type Incident = {
  id: string;
  title: string;
  type: IncidentTypeValue;
  status: IncidentStatusValue;
  description: string | null;
  latitude: number;
  longitude: number;
  zoneId: string | null;
  reportedBy: string | null;
  createdAt: string;
  updatedAt: string;
};

type PrismaIncident = Awaited<ReturnType<typeof prisma.incident.findFirst>>;

function mapIncident(row: NonNullable<PrismaIncident>): Incident {
  return {
    id: row.id,
    title: row.title,
    type: row.type,
    status: row.status,
    description: row.description,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    zoneId: row.zoneId,
    reportedBy: row.reportedById,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString()
  };
}

export async function createIncident(input: {
  title: string;
  type: IncidentTypeValue;
  description?: string | null;
  latitude: number;
  longitude: number;
  zoneId?: string | null;
  reportedBy?: string | null;
}) {
  const incident = await prisma.incident.create({
    data: {
      title: input.title,
      type: input.type,
      description: input.description ?? null,
      latitude: input.latitude,
      longitude: input.longitude,
      zoneId: input.zoneId ?? null,
      reportedById: input.reportedBy ?? null
    }
  });

  return mapIncident(incident);
}

export async function listIncidents(filters: {
  status?: IncidentStatusValue | null;
  type?: IncidentTypeValue | null;
}) {
  const incidents = await prisma.incident.findMany({
    where: {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.type ? { type: filters.type } : {})
    },
    orderBy: { createdAt: 'desc' }
  });

  return incidents.map(mapIncident);
}

export async function updateIncidentStatus(id: string, status: IncidentStatusValue) {
  const existing = await prisma.incident.findUnique({ where: { id } });

  if (!existing) {
    return null;
  }

  const incident = await prisma.incident.update({
    where: { id },
    data: { status }
  });

  return mapIncident(incident);
}
