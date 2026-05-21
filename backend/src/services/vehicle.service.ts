import {
  createVehicle,
  createVehiclePosition,
  findVehicleById,
  listVehiclePositions,
  listVehicles
} from '../models/vehicle.model.js';
import { notFound } from '../shared/errors.js';
import { validate } from '../validators/common.validator.js';
import {
  createVehicleSchema,
  recordPositionSchema,
  type CreateVehicleInput,
  type RecordPositionInput
} from '../validators/vehicle.validator.js';
import { emitRealtime } from '../sockets/realtime.js';

export async function addVehicle(input: CreateVehicleInput, createdBy: string) {
  const data = validate(createVehicleSchema, input);
  return createVehicle({ ...data, createdBy });
}

export async function getVehicles() {
  return listVehicles();
}

export async function getVehicle(id: string) {
  const vehicle = await findVehicleById(id);

  if (!vehicle) {
    throw notFound('Vehicle');
  }

  return vehicle;
}

export async function recordVehiclePosition(input: RecordPositionInput) {
  const data = validate(recordPositionSchema, input);
  await getVehicle(data.vehicleId);
  const position = await createVehiclePosition(data);

  emitRealtime('vehicle:position', position);
  return position;
}

export async function getVehiclePositions(vehicleId: string) {
  await getVehicle(vehicleId);
  return listVehiclePositions(vehicleId);
}
