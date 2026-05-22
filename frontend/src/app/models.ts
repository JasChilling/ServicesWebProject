export type UserRole = 'ADMIN' | 'OPERATOR';
export type VehicleStatus = 'ACTIVE' | 'INACTIVE';
export type TrafficLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type IncidentType = 'ACCIDENT' | 'ROADWORK' | 'ROAD_CLOSED' | 'TRAFFIC_JAM';
export type IncidentStatus = 'REPORTED' | 'IN_PROGRESS' | 'RESOLVED';

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type AuthPayload = {
  token: string;
  user: User;
};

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

export type TrafficZone = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  density: number;
  level: TrafficLevel;
};

export type Incident = {
  id: string;
  title: string;
  type: IncidentType;
  status: IncidentStatus;
  description?: string | null;
  latitude: number;
  longitude: number;
  zoneId?: string | null;
  createdAt: string;
};

export type NotificationItem = {
  id: string;
  userId?: string | null;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export type DashboardStats = {
  vehicles: number;
  zones: number;
  congestedZones: number;
  activeIncidents: number;
  unreadNotifications: number;
  averageDensity: number;
};

export type ReverseGeocodeResult = {
  label: string;
  displayName: string;
  latitude: number;
  longitude: number;
  source: 'nominatim' | 'fallback';
};

export type SelectOption<T = string> = {
  label: string;
  value: T;
};
