import { prisma } from '../db/prisma.js';
import type { VehicleStatusValue } from '../shared/enums/index.js';

export type Vehicle = {
  id: string;
  plateNumber: string;
  type: string;
  status: VehicleStatusValue;
  description: string | null;
  createdBy: string | null;
  createdAt: string;
};

export type VehiclePosition = {
  id: string;
  vehicleId: string;
  latitude: number;
  longitude: number;
  speed: number;
  recordedAt: string;
};

type PrismaVehicle = Awaited<ReturnType<typeof prisma.vehicle.findFirst>>;
type PrismaPosition = Awaited<ReturnType<typeof prisma.vehiclePosition.findFirst>>;

function mapVehicle(row: NonNullable<PrismaVehicle>): Vehicle {
  return {
    id: row.id,
    plateNumber: row.plateNumber,
    type: row.type,
    status: row.status,
    description: row.description,
    createdBy: row.createdById,
    createdAt: row.createdAt.toISOString()
  };
}

function mapPosition(row: NonNullable<PrismaPosition>): VehiclePosition {
  return {
    id: row.id,
    vehicleId: row.vehicleId,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    speed: Number(row.speed),
    recordedAt: row.recordedAt.toISOString()
  };
}

export async function createVehicle(input: {
  plateNumber: string;
  type: string;
  status: VehicleStatusValue;
  description?: string | null;
  createdBy?: string | null;
}) {
  const vehicle = await prisma.vehicle.create({
    data: {
      plateNumber: input.plateNumber,
      type: input.type,
      status: input.status,
      description: input.description ?? null,
      createdById: input.createdBy ?? null
    }
  });

  return mapVehicle(vehicle);
}

export async function listVehicles() {
  const vehicles = await prisma.vehicle.findMany({
    orderBy: { createdAt: 'desc' }
  });

  return vehicles.map(mapVehicle);
}

export async function findVehicleById(id: string) {
  const vehicle = await prisma.vehicle.findUnique({ where: { id } });
  return vehicle ? mapVehicle(vehicle) : null;
}

export async function createVehiclePosition(input: {
  vehicleId: string;
  latitude: number;
  longitude: number;
  speed: number;
}) {
  const position = await prisma.vehiclePosition.create({
    data: input
  });

  return mapPosition(position);
}

export async function listVehiclePositions(vehicleId: string) {
  const positions = await prisma.vehiclePosition.findMany({
    where: { vehicleId },
    orderBy: { recordedAt: 'desc' }
  });

  return positions.map(mapPosition);
}
