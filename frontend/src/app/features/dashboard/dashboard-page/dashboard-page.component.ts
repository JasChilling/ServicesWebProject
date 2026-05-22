import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { FormsModule, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TabsModule } from 'primeng/tabs';
import { ApiService } from '../../../core/api/api.service';
import {
  DashboardStats,
  Incident,
  IncidentStatus,
  IncidentType,
  NotificationItem,
  SelectOption,
  TrafficZone,
  UserRole,
  Vehicle,
  VehiclePosition,
  VehicleStatus
} from '../../../core/models';
import {
  INCIDENT_STATUS_OPTIONS,
  INCIDENT_TYPE_OPTIONS,
  VEHICLE_STATUS_OPTIONS
} from '../../../shared/domain/app-options';
import { incidentTypeLabel } from '../../../shared/domain/domain-formatters';
import {
  ApplyCoordinatesOptions,
  LocationInputEvent,
  LocationSuggestion,
  LocationTarget,
  MapPointSelection
} from '../../../shared/location/location.models';
import { BASE_LOCATION_SUGGESTIONS } from '../../../shared/location/location-suggestions';
import { MessageBannerComponent } from '../../../shared/ui/message-banner/message-banner.component';
import { DashboardSidebarComponent } from '../components/dashboard-sidebar/dashboard-sidebar.component';
import { DashboardTopbarComponent } from '../components/dashboard-topbar/dashboard-topbar.component';
import { IncidentsTabComponent } from '../components/incidents-tab/incidents-tab.component';
import { NotificationsTabComponent } from '../components/notifications-tab/notifications-tab.component';
import { OverviewTabComponent } from '../components/overview-tab/overview-tab.component';
import { StatsGridComponent } from '../components/stats-grid/stats-grid.component';
import { TrafficMapComponent } from '../components/traffic-map/traffic-map.component';
import { TrafficTabComponent } from '../components/traffic-tab/traffic-tab.component';
import { VehiclesTabComponent } from '../components/vehicles-tab/vehicles-tab.component';
import {
  DashboardTab,
  DensityForm,
  IncidentForm,
  IncidentStatusChange,
  NotificationForm,
  PositionForm,
  VehicleForm,
  ZoneForm
} from '../dashboard.models';

@Component({
  selector: 'app-dashboard-page',
  imports: [
    DashboardSidebarComponent,
    DashboardTopbarComponent,
    FormsModule,
    IncidentsTabComponent,
    MessageBannerComponent,
    NotificationsTabComponent,
    OverviewTabComponent,
    ReactiveFormsModule,
    StatsGridComponent,
    TabsModule,
    TrafficMapComponent,
    TrafficTabComponent,
    VehiclesTabComponent
  ],
  templateUrl: './dashboard-page.component.html'
})
export class DashboardPageComponent implements OnInit {
  readonly api = inject(ApiService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly defaultZoneName = 'Berges du Lac 2';
  private readonly defaultIncidentTitle = 'Accident leger';
  private readonly locationLookupLabel = 'Recherche du lieu...';
  private pendingReverseGeocodeId = 0;
  private lastAutoZoneName = '';
  private lastAutoIncidentTitle = '';

  @ViewChild(TrafficMapComponent) private readonly trafficMap?: TrafficMapComponent;

  loading = false;
  error = '';
  notice = '';
  activeTab: DashboardTab = 'overview';
  stats: DashboardStats | null = null;
  vehicles: Vehicle[] = [];
  positions: VehiclePosition[] = [];
  zones: TrafficZone[] = [];
  incidents: Incident[] = [];
  notifications: NotificationItem[] = [];
  selectedVehicleId = '';
  mapLocationQuery = '';
  positionLocationQuery = '';
  zoneLocationQuery = this.defaultZoneName;
  incidentLocationQuery = '';

  readonly statusOptions = VEHICLE_STATUS_OPTIONS;
  readonly incidentTypeOptions = INCIDENT_TYPE_OPTIONS;
  readonly incidentStatusOptions = INCIDENT_STATUS_OPTIONS;

  vehicleOptions: SelectOption[] = [];
  zoneOptions: SelectOption[] = [];

  readonly vehicleForm: VehicleForm = this.fb.group({
    plateNumber: ['TU-3307', [Validators.required]],
    type: ['Patrol', [Validators.required]],
    status: ['ACTIVE' as VehicleStatus],
    description: ['']
  });

  readonly positionForm: PositionForm = this.fb.group({
    vehicleId: ['', [Validators.required]],
    latitude: [36.8065, [Validators.required]],
    longitude: [10.1815, [Validators.required]],
    speed: [35, [Validators.required]]
  });

  readonly zoneForm: ZoneForm = this.fb.group({
    name: [this.defaultZoneName, [Validators.required]],
    latitude: [36.8497, [Validators.required]],
    longitude: [10.2796, [Validators.required]],
    radiusMeters: [700, [Validators.required]],
    density: [52, [Validators.required]]
  });

  readonly densityForm: DensityForm = this.fb.group({
    zoneId: ['', [Validators.required]],
    density: [68, [Validators.required]]
  });

  readonly incidentForm: IncidentForm = this.fb.group({
    title: [this.defaultIncidentTitle, [Validators.required]],
    type: ['ACCIDENT' as IncidentType],
    status: ['IN_PROGRESS' as IncidentStatus],
    description: ['Voie partiellement bloquee'],
    latitude: [36.8065, [Validators.required]],
    longitude: [10.1815, [Validators.required]],
    zoneId: ['']
  });

  readonly notificationForm: NotificationForm = this.fb.group({
    title: ['Alerte circulation', [Validators.required]],
    message: ['Densite elevee detectee dans une zone surveillee.', [Validators.required]]
  });

  async ngOnInit() {
    await this.restoreSession();
  }

  logout() {
    this.api.logout();
    this.stats = null;
    this.vehicles = [];
    this.positions = [];
    this.zones = [];
    this.incidents = [];
    this.notifications = [];
  }

  async refreshAll(showSpinner = true) {
    await this.run(
      async () => {
        const [stats, vehicles, zones, incidents, notifications] = await Promise.all([
          this.api.stats(),
          this.api.vehicles(),
          this.api.trafficZones(),
          this.api.incidents(),
          this.api.notifications()
        ]);

        this.stats = stats;
        this.vehicles = vehicles;
        this.zones = zones;
        this.incidents = incidents;
        this.notifications = notifications;
        this.vehicleOptions = vehicles.map((vehicle) => ({
          label: `${vehicle.plateNumber} - ${vehicle.type}`,
          value: vehicle.id
        }));
        this.zoneOptions = zones.map((zone) => ({
          label: zone.name,
          value: zone.id
        }));
        this.syncSelectedControls();

        if (this.selectedVehicleId) {
          this.positions = await this.api.vehiclePositions(this.selectedVehicleId);
        }
      },
      showSpinner
    );
  }

  async addVehicle() {
    await this.run(async () => {
      await this.api.addVehicle(this.blankToNull(this.vehicleForm.getRawValue()));
      await this.refreshAll(false);
      this.notice = 'Vehicule ajoute.';
    });
  }

  async recordPosition() {
    await this.run(async () => {
      const input = this.positionForm.getRawValue();
      await this.api.recordPosition(input);
      this.selectedVehicleId = this.positionForm.controls.vehicleId.value;
      this.positions = await this.api.vehiclePositions(this.selectedVehicleId);
      await this.refreshAll(false);
      this.focusCoordinates(input.latitude, input.longitude);
      this.notice = 'Position GPS enregistree.';
    });
  }

  async createZone() {
    await this.run(async () => {
      const input = this.zoneForm.getRawValue();
      await this.api.createZone(input);
      await this.refreshAll(false);
      this.focusCoordinates(input.latitude, input.longitude);
      this.notice = 'Zone creee.';
    });
  }

  async updateDensity() {
    await this.run(async () => {
      const value = this.densityForm.getRawValue();
      await this.api.updateDensity(value.zoneId, value.density);
      await this.refreshAll(false);
      this.notice = 'Densite mise a jour.';
    });
  }

  async declareIncident() {
    await this.run(async () => {
      const rawInput = this.incidentForm.getRawValue();
      const { status: _status, ...input } = this.blankToNull(rawInput);
      await this.api.declareIncident(input);
      await this.refreshAll(false);
      this.focusCoordinates(rawInput.latitude, rawInput.longitude);
      this.notice = 'Incident signale.';
    });
  }

  async updateIncidentStatus(change: IncidentStatusChange) {
    await this.run(async () => {
      await this.api.updateIncidentStatus(change.incident.id, change.status);
      await this.refreshAll(false);
      this.notice = 'Statut modifie.';
    });
  }

  async sendNotification() {
    await this.run(async () => {
      await this.api.sendNotification(this.notificationForm.getRawValue());
      await this.refreshAll(false);
      this.notice = 'Notification envoyee.';
    });
  }

  async markRead(notification: NotificationItem) {
    await this.run(async () => {
      await this.api.markNotificationRead(notification.id);
      await this.refreshAll(false);
    });
  }

  async selectVehicle(vehicleId: string) {
    this.selectedVehicleId = vehicleId;
    this.positionForm.controls.vehicleId.setValue(vehicleId);
    await this.run(async () => {
      this.positions = vehicleId ? await this.api.vehiclePositions(vehicleId) : [];
    });
  }

  locationSuggestions() {
    const dynamicSuggestions: LocationSuggestion[] = [
      ...this.zones.map((zone) => ({
        id: `zone-${zone.id}`,
        label: zone.name,
        detail: `Zone ${zone.level.toLowerCase()} - ${zone.density}%`,
        latitude: zone.latitude,
        longitude: zone.longitude
      })),
      ...this.incidents
        .filter((incident) => incident.status !== 'RESOLVED')
        .map((incident) => ({
          id: `incident-${incident.id}`,
          label: incident.title,
          detail: incidentTypeLabel(incident.type),
          latitude: incident.latitude,
          longitude: incident.longitude
        })),
      ...this.positions.slice(0, 6).map((position, index) => ({
        id: `position-${position.id}`,
        label: `Position vehicule ${index + 1}`,
        detail: `${position.speed} km/h`,
        latitude: position.latitude,
        longitude: position.longitude
      }))
    ];

    const suggestions = [...BASE_LOCATION_SUGGESTIONS, ...dynamicSuggestions];
    const seen = new Set<string>();
    return suggestions.filter((suggestion) => {
      const key = `${suggestion.label}-${suggestion.latitude.toFixed(5)}-${suggestion.longitude.toFixed(5)}`;
      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    });
  }

  onLocationQueryChange(event: LocationInputEvent) {
    this.updateLocationQuery(event.target, event.value);
  }

  updateLocationQuery(target: LocationTarget, value: string) {
    this.setLocationQuery(target, value);
    const suggestion = this.findLocationSuggestion(value);
    if (suggestion) {
      this.applyLocationSuggestion(target, suggestion);
    }
  }

  async applyLocationInput(event: LocationInputEvent) {
    await this.applyLocationInputValue(event.target, event.value);
  }

  applyFormCoordinates(target: LocationTarget) {
    const coordinates = this.getFormCoordinates(target);
    if (!coordinates) {
      return;
    }

    void this.applyReverseGeocodedCoordinates(
      target,
      coordinates.latitude,
      coordinates.longitude,
      this.formatCoordinateLabel(coordinates.latitude, coordinates.longitude)
    );
  }

  updateMapLocationQuery(value: string) {
    this.mapLocationQuery = value;
    this.updateLocationQuery(this.activeLocationTarget(), value);
  }

  applyMapLocationInput(value = this.mapLocationQuery) {
    this.mapLocationQuery = value;
    const query = this.mapLocationQuery || this.getLocationQuery(this.activeLocationTarget());
    void this.applyLocationInputValue(this.activeLocationTarget(), query);
  }

  selectMapPoint(selection: MapPointSelection) {
    void this.applyReverseGeocodedCoordinates(
      this.activeLocationTarget(),
      selection.latitude,
      selection.longitude,
      selection.label
    );
    this.notice = 'Position carte selectionnee.';
  }

  private async restoreSession() {
    const user = await this.api.me();
    if (!user) {
      this.logout();
      return;
    }

    this.api.user.set(user);
    this.api.connectRealtime(() => {
      void this.refreshAll(false);
    });
    await this.refreshAll(false);
  }

  private activeLocationTarget(): LocationTarget {
    if (this.activeTab === 'vehicles') {
      return 'position';
    }

    if (this.activeTab === 'incidents') {
      return 'incident';
    }

    return 'zone';
  }

  private applyLocationSuggestion(target: LocationTarget, suggestion: LocationSuggestion) {
    this.pendingReverseGeocodeId += 1;
    this.applyCoordinates(target, suggestion.latitude, suggestion.longitude, suggestion.label);
  }

  private async applyLocationInputValue(target: LocationTarget, value: string) {
    const suggestion = this.findLocationSuggestion(value);
    if (suggestion) {
      this.applyLocationSuggestion(target, suggestion);
      return;
    }

    const coordinates = this.parseCoordinates(value);
    if (coordinates) {
      await this.applyReverseGeocodedCoordinates(target, coordinates.latitude, coordinates.longitude, value);
    }
  }

  private async applyReverseGeocodedCoordinates(
    target: LocationTarget,
    latitude: number,
    longitude: number,
    fallbackLabel: string
  ) {
    const lookupId = ++this.pendingReverseGeocodeId;
    const roundedLatitude = this.roundCoordinate(latitude);
    const roundedLongitude = this.roundCoordinate(longitude);

    this.applyCoordinates(target, roundedLatitude, roundedLongitude, this.locationLookupLabel, {
      updateNamedField: false
    });

    const label = await this.resolveLocationLabel(roundedLatitude, roundedLongitude, fallbackLabel);
    if (lookupId !== this.pendingReverseGeocodeId) {
      return;
    }

    this.applyCoordinates(target, roundedLatitude, roundedLongitude, label, {
      updateNamedField: this.parseCoordinates(label) === null
    });
  }

  private applyCoordinates(
    target: LocationTarget,
    latitude: number,
    longitude: number,
    label: string,
    options: ApplyCoordinatesOptions = {}
  ) {
    const roundedLatitude = this.roundCoordinate(latitude);
    const roundedLongitude = this.roundCoordinate(longitude);
    const updateNamedField = options.updateNamedField ?? true;

    this.setLocationQuery(target, label);
    this.mapLocationQuery = label;

    if (target === 'position') {
      this.positionForm.patchValue({
        latitude: roundedLatitude,
        longitude: roundedLongitude
      });
    }

    if (target === 'zone') {
      this.zoneForm.patchValue({
        latitude: roundedLatitude,
        longitude: roundedLongitude
      });

      this.updateZoneName(label, updateNamedField);
    }

    if (target === 'incident') {
      this.incidentForm.patchValue({
        latitude: roundedLatitude,
        longitude: roundedLongitude
      });

      this.updateIncidentTitle(label, updateNamedField);
    }

    this.focusCoordinates(roundedLatitude, roundedLongitude);
  }

  private async resolveLocationLabel(latitude: number, longitude: number, fallbackLabel: string) {
    try {
      const result = await this.api.reverseGeocode(latitude, longitude);
      return result.label || result.displayName || fallbackLabel;
    } catch {
      return fallbackLabel;
    }
  }

  private updateZoneName(label: string, enabled: boolean) {
    if (!enabled) {
      return;
    }

    const currentName = this.zoneForm.controls.name.value.trim();
    if (this.shouldReplaceNamedLocation(currentName, this.defaultZoneName, this.lastAutoZoneName)) {
      this.zoneForm.controls.name.setValue(label);
      this.lastAutoZoneName = label;
    }
  }

  private updateIncidentTitle(label: string, enabled: boolean) {
    if (!enabled) {
      return;
    }

    const currentTitle = this.incidentForm.controls.title.value.trim();
    if (this.shouldReplaceNamedLocation(currentTitle, this.defaultIncidentTitle, this.lastAutoIncidentTitle)) {
      this.incidentForm.controls.title.setValue(label);
      this.lastAutoIncidentTitle = label;
    }
  }

  private shouldReplaceNamedLocation(value: string, defaultValue: string, lastAutoValue: string) {
    return (
      !value ||
      value === defaultValue ||
      value === lastAutoValue ||
      value === this.locationLookupLabel ||
      this.parseCoordinates(value) !== null
    );
  }

  private findLocationSuggestion(value: string) {
    const normalizedValue = this.normalizeLocationValue(value);
    if (!normalizedValue) {
      return null;
    }

    return (
      this.locationSuggestions().find((suggestion) => this.normalizeLocationValue(suggestion.label) === normalizedValue) ??
      null
    );
  }

  private getLocationQuery(target: LocationTarget) {
    if (target === 'position') {
      return this.positionLocationQuery;
    }

    if (target === 'incident') {
      return this.incidentLocationQuery;
    }

    return this.zoneLocationQuery;
  }

  private setLocationQuery(target: LocationTarget, value: string) {
    if (target === 'position') {
      this.positionLocationQuery = value;
      return;
    }

    if (target === 'incident') {
      this.incidentLocationQuery = value;
      return;
    }

    this.zoneLocationQuery = value;
  }

  private getFormCoordinates(target: LocationTarget) {
    const value =
      target === 'position'
        ? this.positionForm.getRawValue()
        : target === 'incident'
          ? this.incidentForm.getRawValue()
          : this.zoneForm.getRawValue();
    const latitude = Number(value.latitude);
    const longitude = Number(value.longitude);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return null;
    }

    return { latitude, longitude };
  }

  private parseCoordinates(value: string) {
    const match = value.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)$/);
    if (!match) {
      return null;
    }

    const latitude = Number(match[1]);
    const longitude = Number(match[2]);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return null;
    }

    return { latitude, longitude };
  }

  private formatCoordinateLabel(latitude: number, longitude: number) {
    return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  }

  private normalizeLocationValue(value: string) {
    return value.trim().toLocaleLowerCase();
  }

  private roundCoordinate(value: number) {
    return Number(value.toFixed(6));
  }

  private focusCoordinates(latitude: number, longitude: number) {
    this.trafficMap?.focusCoordinates(latitude, longitude);
  }

  private async run(action: () => Promise<void>, showSpinner = true) {
    this.error = '';
    if (showSpinner) {
      this.loading = true;
    }

    try {
      await action();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'Une erreur est survenue.';
    } finally {
      this.loading = false;
    }
  }

  private syncSelectedControls() {
    if (!this.vehicles.some((vehicle) => vehicle.id === this.selectedVehicleId)) {
      this.selectedVehicleId = this.vehicles[0]?.id ?? '';
    }

    if (this.selectedVehicleId) {
      this.positionForm.controls.vehicleId.setValue(this.selectedVehicleId);
    }

    const firstZone = this.zones[0]?.id ?? '';
    if (!this.densityForm.controls.zoneId.value && firstZone) {
      this.densityForm.controls.zoneId.setValue(firstZone);
    }

    if (!this.incidentForm.controls.zoneId.value && firstZone) {
      this.incidentForm.controls.zoneId.setValue(firstZone);
    }
  }

  private blankToNull(value: object): Record<string, unknown> {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, item === '' ? null : item]));
  }
}
