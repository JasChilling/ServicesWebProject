import { prisma } from '../db/prisma.js';
import type { TrafficLevelValue } from '../shared/enums/index.js';

export type TrafficZone = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  density: number;
  level: TrafficLevelValue;
  createdAt: string;
};

type PrismaTrafficZone = Awaited<ReturnType<typeof prisma.trafficZone.findFirst>>;

function mapZone(row: NonNullable<PrismaTrafficZone>): TrafficZone {
  return {
    id: row.id,
    name: row.name,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    radiusMeters: row.radiusMeters,
    density: row.density,
    level: row.level,
    createdAt: row.createdAt.toISOString()
  };
}

export async function createZone(input: {
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  density: number;
  level: TrafficLevelValue;
}) {
  const zone = await prisma.trafficZone.create({
    data: input
  });

  return mapZone(zone);
}

export async function listZones() {
  const zones = await prisma.trafficZone.findMany({
    orderBy: [{ density: 'desc' }, { name: 'asc' }]
  });

  return zones.map(mapZone);
}

export async function findZoneById(id: string) {
  const zone = await prisma.trafficZone.findUnique({ where: { id } });
  return zone ? mapZone(zone) : null;
}

export async function updateZoneDensity(id: string, density: number, level: TrafficLevelValue) {
  const zone = await prisma.trafficZone.update({
    where: { id },
    data: { density, level }
  });

  return mapZone(zone);
}

export async function listCongestedZones() {
  const zones = await prisma.trafficZone.findMany({
    where: { level: 'HIGH' },
    orderBy: { density: 'desc' }
  });

  return zones.map(mapZone);
}
