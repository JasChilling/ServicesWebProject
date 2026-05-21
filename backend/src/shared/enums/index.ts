export const UserRole = {
  ADMIN: 'ADMIN',
  OPERATOR: 'OPERATOR'
} as const;

export const VehicleStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE'
} as const;

export const TrafficLevel = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH'
} as const;

export const IncidentType = {
  ACCIDENT: 'ACCIDENT',
  ROADWORK: 'ROADWORK',
  ROAD_CLOSED: 'ROAD_CLOSED',
  TRAFFIC_JAM: 'TRAFFIC_JAM'
} as const;

export const IncidentStatus = {
  REPORTED: 'REPORTED',
  IN_PROGRESS: 'IN_PROGRESS',
  RESOLVED: 'RESOLVED'
} as const;

export type UserRoleValue = (typeof UserRole)[keyof typeof UserRole];
export type VehicleStatusValue = (typeof VehicleStatus)[keyof typeof VehicleStatus];
export type TrafficLevelValue = (typeof TrafficLevel)[keyof typeof TrafficLevel];
export type IncidentTypeValue = (typeof IncidentType)[keyof typeof IncidentType];
export type IncidentStatusValue = (typeof IncidentStatus)[keyof typeof IncidentStatus];
