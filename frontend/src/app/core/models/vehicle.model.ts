export type VehicleStatus = 'ACTIVE' | 'INACTIVE';

export type Vehicle = {
  id: string;
  plateNumber: string;
  type: string;
  status: VehicleStatus;
  description?: string | null;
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
