import { IncidentStatus, IncidentType, TrafficLevel, VehicleStatus } from '../../core/models';
import { INCIDENT_TYPE_OPTIONS } from './app-options';

export type AppSeverity = 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast';

export function levelSeverity(level: TrafficLevel): AppSeverity {
  return level === 'HIGH' ? 'danger' : level === 'MEDIUM' ? 'warn' : 'success';
}

export function statusSeverity(status: IncidentStatus | VehicleStatus): AppSeverity {
  if (status === 'RESOLVED' || status === 'ACTIVE') {
    return 'success';
  }

  if (status === 'IN_PROGRESS') {
    return 'warn';
  }

  return 'danger';
}

export function incidentTypeLabel(type: IncidentType): string {
  return INCIDENT_TYPE_OPTIONS.find((option) => option.value === type)?.label ?? type;
}

export function levelColor(level: TrafficLevel): string {
  return level === 'HIGH' ? '#d92d20' : level === 'MEDIUM' ? '#dc6803' : '#079455';
}
