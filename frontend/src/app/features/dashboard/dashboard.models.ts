import { FormControl, FormGroup } from '@angular/forms';
import {
  Incident,
  IncidentStatus,
  IncidentType,
  VehicleStatus
} from '../../core/models';

export type DashboardTab = 'overview' | 'vehicles' | 'traffic' | 'incidents' | 'notifications';

export type VehicleForm = FormGroup<{
  plateNumber: FormControl<string>;
  type: FormControl<string>;
  status: FormControl<VehicleStatus>;
  description: FormControl<string>;
}>;

export type PositionForm = FormGroup<{
  vehicleId: FormControl<string>;
  latitude: FormControl<number>;
  longitude: FormControl<number>;
  speed: FormControl<number>;
}>;

export type ZoneForm = FormGroup<{
  name: FormControl<string>;
  latitude: FormControl<number>;
  longitude: FormControl<number>;
  radiusMeters: FormControl<number>;
  density: FormControl<number>;
}>;

export type DensityForm = FormGroup<{
  zoneId: FormControl<string>;
  density: FormControl<number>;
}>;

export type IncidentForm = FormGroup<{
  title: FormControl<string>;
  type: FormControl<IncidentType>;
  status: FormControl<IncidentStatus>;
  description: FormControl<string>;
  latitude: FormControl<number>;
  longitude: FormControl<number>;
  zoneId: FormControl<string>;
}>;

export type NotificationForm = FormGroup<{
  title: FormControl<string>;
  message: FormControl<string>;
}>;

export type IncidentStatusChange = {
  incident: Incident;
  status: IncidentStatus;
};
