import {
  IncidentStatus,
  IncidentType,
  SelectOption,
  UserRole,
  VehicleStatus
} from '../../core/models';

export const ROLE_OPTIONS: SelectOption<UserRole>[] = [
  { label: 'Operator', value: 'OPERATOR' },
  { label: 'Admin', value: 'ADMIN' }
];

export const VEHICLE_STATUS_OPTIONS: SelectOption<VehicleStatus>[] = [
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' }
];

export const INCIDENT_TYPE_OPTIONS: SelectOption<IncidentType>[] = [
  { label: 'Accident', value: 'ACCIDENT' },
  { label: 'Travaux', value: 'ROADWORK' },
  { label: 'Route fermee', value: 'ROAD_CLOSED' },
  { label: 'Embouteillage', value: 'TRAFFIC_JAM' }
];

export const INCIDENT_STATUS_OPTIONS: SelectOption<IncidentStatus>[] = [
  { label: 'Signale', value: 'REPORTED' },
  { label: 'En cours', value: 'IN_PROGRESS' },
  { label: 'Resolu', value: 'RESOLVED' }
];
