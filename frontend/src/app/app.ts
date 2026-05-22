import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { FormsModule, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import * as L from 'leaflet';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ProgressBarModule } from 'primeng/progressbar';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import { ApiService } from './api';
import {
  DashboardStats,
  Incident,
  IncidentStatus,
  IncidentType,
  NotificationItem,
  SelectOption,
  TrafficLevel,
  TrafficZone,
  UserRole,
  Vehicle,
  VehiclePosition,
  VehicleStatus
} from './models';

type LocationTarget = 'position' | 'zone' | 'incident';

type LocationSuggestion = {
  id: string;
  label: string;
  detail: string;
  latitude: number;
  longitude: number;
};

type ApplyCoordinatesOptions = {
  updateNamedField?: boolean;
};

@Component({
  selector: 'app-root',
  imports: [
    BadgeModule,
    ButtonModule,
    CardModule,
    CommonModule,
    FormsModule,
    InputTextModule,
    PasswordModule,
    ProgressBarModule,
    ReactiveFormsModule,
    SelectModule,
    TableModule,
    TabsModule,
    TagModule,
    TextareaModule,
    TooltipModule
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  readonly api = inject(ApiService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly defaultCenter: L.LatLngTuple = [36.8065, 10.1815];
  private readonly defaultZoneName = 'Berges du Lac 2';
  private readonly defaultIncidentTitle = 'Accident leger';
  private readonly locationLookupLabel = 'Recherche du lieu...';
  private mapElement?: ElementRef<HTMLDivElement>;
  private map?: L.Map;
  private mapLayers?: L.LayerGroup;
  private draftLocationMarker?: L.CircleMarker;
  private draftLocationPoint?: L.LatLngTuple;
  private pendingReverseGeocodeId = 0;
  private lastAutoZoneName = '';
  private lastAutoIncidentTitle = '';

  @ViewChild('mapCanvas')
  set mapCanvas(element: ElementRef<HTMLDivElement> | undefined) {
    this.mapElement = element;
    if (element) {
      queueMicrotask(() => this.initMap());
    }
  }

  loading = false;
  error = '';
  notice = '';
  activeTab = 'overview';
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

  readonly baseLocationSuggestions: LocationSuggestion[] = [
    {
      id: 'place-tunis-centre',
      label: 'Centre-ville Tunis',
      detail: 'Avenue Habib Bourguiba',
      latitude: 36.8065,
      longitude: 10.1815
    },
    {
      id: 'place-lac-2',
      label: 'Berges du Lac 2',
      detail: 'Zone nord-est de Tunis',
      latitude: 36.8497,
      longitude: 10.2796
    },
    {
      id: 'place-lac-1',
      label: 'Berges du Lac 1',
      detail: 'Zone d affaires du Lac',
      latitude: 36.8322,
      longitude: 10.2396
    },
    {
      id: 'place-aeroport',
      label: 'Aeroport Tunis-Carthage',
      detail: 'Acces aeroport',
      latitude: 36.851,
      longitude: 10.2272
    },
    {
      id: 'place-la-marsa',
      label: 'La Marsa',
      detail: 'Banlieue nord',
      latitude: 36.8782,
      longitude: 10.3247
    },
    {
      id: 'place-carthage',
      label: 'Carthage',
      detail: 'Axe Carthage',
      latitude: 36.8589,
      longitude: 10.3303
    },
    {
      id: 'place-ariana',
      label: 'Ariana',
      detail: 'Nord-ouest de Tunis',
      latitude: 36.8625,
      longitude: 10.1956
    },
    {
      id: 'place-megrine',
      label: 'Megrine',
      detail: 'Sud de Tunis',
      latitude: 36.7706,
      longitude: 10.2319
    }
  ];

  readonly roleOptions: SelectOption<UserRole>[] = [
    { label: 'Operator', value: 'OPERATOR' },
    { label: 'Admin', value: 'ADMIN' }
  ];
  readonly statusOptions: SelectOption<VehicleStatus>[] = [
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Inactive', value: 'INACTIVE' }
  ];
  readonly incidentTypeOptions: SelectOption<IncidentType>[] = [
    { label: 'Accident', value: 'ACCIDENT' },
    { label: 'Travaux', value: 'ROADWORK' },
    { label: 'Route fermee', value: 'ROAD_CLOSED' },
    { label: 'Embouteillage', value: 'TRAFFIC_JAM' }
  ];
  readonly incidentStatusOptions: SelectOption<IncidentStatus>[] = [
    { label: 'Signale', value: 'REPORTED' },
    { label: 'En cours', value: 'IN_PROGRESS' },
    { label: 'Resolu', value: 'RESOLVED' }
  ];

  vehicleOptions: SelectOption[] = [];
  zoneOptions: SelectOption[] = [];

  readonly loginForm = this.fb.group({
    email: ['admin@traffic.local', [Validators.required, Validators.email]],
    password: ['password', [Validators.required]]
  });
  readonly registerForm = this.fb.group({
    name: ['Traffic Operator', [Validators.required, Validators.minLength(2)]],
    email: ['operator2@traffic.local', [Validators.required, Validators.email]],
    password: ['password', [Validators.required, Validators.minLength(6)]],
    role: ['OPERATOR' as UserRole]
  });
  readonly vehicleForm = this.fb.group({
    plateNumber: ['TU-3307', [Validators.required]],
    type: ['Patrol', [Validators.required]],
    status: ['ACTIVE' as VehicleStatus],
    description: ['']
  });
  readonly positionForm = this.fb.group({
    vehicleId: ['', [Validators.required]],
    latitude: [36.8065, [Validators.required]],
    longitude: [10.1815, [Validators.required]],
    speed: [35, [Validators.required]]
  });
  readonly zoneForm = this.fb.group({
    name: [this.defaultZoneName, [Validators.required]],
    latitude: [36.8497, [Validators.required]],
    longitude: [10.2796, [Validators.required]],
    radiusMeters: [700, [Validators.required]],
    density: [52, [Validators.required]]
  });
  readonly densityForm = this.fb.group({
    zoneId: ['', [Validators.required]],
    density: [68, [Validators.required]]
  });
  readonly incidentForm = this.fb.group({
    title: [this.defaultIncidentTitle, [Validators.required]],
    type: ['ACCIDENT' as IncidentType],
    status: ['IN_PROGRESS' as IncidentStatus],
    description: ['Voie partiellement bloquee'],
    latitude: [36.8065, [Validators.required]],
    longitude: [10.1815, [Validators.required]],
    zoneId: ['']
  });
  readonly notificationForm = this.fb.group({
    title: ['Alerte circulation', [Validators.required]],
    message: ['Densite elevee detectee dans une zone surveillee.', [Validators.required]]
  });

  async ngOnInit() {
    if (this.api.token()) {
      await this.restoreSession();
    }
  }

  async login() {
    await this.run(async () => {
      const payload = await this.api.login(this.loginForm.getRawValue());
      this.api.setSession(payload);
      await this.restoreSession();
      this.notice = 'Connexion reussie.';
    });
  }

  async register() {
    await this.run(async () => {
      const payload = await this.api.register(this.registerForm.getRawValue());
      this.api.setSession(payload);
      await this.restoreSession();
      this.notice = 'Compte cree.';
    });
  }

  logout() {
    this.api.logout();
    this.map?.remove();
    this.map = undefined;
    this.mapLayers = undefined;
    this.draftLocationMarker = undefined;
    this.draftLocationPoint = undefined;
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

        this.renderMap();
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

  async updateIncidentStatus(incident: Incident, status: IncidentStatus) {
    await this.run(async () => {
      await this.api.updateIncidentStatus(incident.id, status);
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
      this.renderMap();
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
          detail: this.typeLabel(incident.type),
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

    const suggestions = [...this.baseLocationSuggestions, ...dynamicSuggestions];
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

  updateLocationQuery(target: LocationTarget, value: string) {
    this.setLocationQuery(target, value);
    const suggestion = this.findLocationSuggestion(value);
    if (suggestion) {
      this.applyLocationSuggestion(target, suggestion);
    }
  }

  async applyLocationInput(target: LocationTarget, value: string) {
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

  focusFormLocation(target: LocationTarget) {
    const query = this.getLocationQuery(target);
    void this.applyLocationInput(target, query);
  }

  focusCurrentMapLocation() {
    const query = this.mapLocationQuery || this.getLocationQuery(this.activeLocationTarget());
    void this.applyLocationInput(this.activeLocationTarget(), query);
  }

  updateMapLocationQuery(value: string) {
    this.mapLocationQuery = value;
    this.updateLocationQuery(this.activeLocationTarget(), value);
  }

  applyMapLocationInput() {
    this.focusCurrentMapLocation();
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

  levelSeverity(level: TrafficLevel) {
    return level === 'HIGH' ? 'danger' : level === 'MEDIUM' ? 'warn' : 'success';
  }

  statusSeverity(status: IncidentStatus | VehicleStatus) {
    if (status === 'RESOLVED' || status === 'ACTIVE') {
      return 'success';
    }

    if (status === 'IN_PROGRESS') {
      return 'warn';
    }

    return 'danger';
  }

  typeLabel(type: IncidentType) {
    return this.incidentTypeOptions.find((option) => option.value === type)?.label ?? type;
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

  private initMap() {
    if (!this.mapElement || this.map) {
      return;
    }

    this.map = L.map(this.mapElement.nativeElement, {
      zoomControl: false
    }).setView(this.defaultCenter, 12);
    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(this.map);
    this.map.on('click', (event: L.LeafletMouseEvent) => {
      const label = this.formatCoordinateLabel(event.latlng.lat, event.latlng.lng);
      void this.applyReverseGeocodedCoordinates(this.activeLocationTarget(), event.latlng.lat, event.latlng.lng, label);
      this.notice = 'Position carte selectionnee.';
    });
    this.mapLayers = L.layerGroup().addTo(this.map);
    this.renderMap();
  }

  private renderMap() {
    if (!this.map || !this.mapLayers) {
      return;
    }

    this.mapLayers.clearLayers();
    const bounds: L.LatLngTuple[] = [];

    this.zones.forEach((zone) => {
      const point: L.LatLngTuple = [zone.latitude, zone.longitude];
      bounds.push(point);
      L.circle(point, {
        radius: zone.radiusMeters,
        color: this.levelColor(zone.level),
        fillColor: this.levelColor(zone.level),
        fillOpacity: 0.12,
        weight: 2
      })
        .bindPopup(`${zone.name}<br>Densite ${zone.density}%`)
        .addTo(this.mapLayers!);
    });

    this.incidents
      .filter((incident) => incident.status !== 'RESOLVED')
      .forEach((incident) => {
        const point: L.LatLngTuple = [incident.latitude, incident.longitude];
        bounds.push(point);
        L.circleMarker(point, {
          radius: 8,
          color: '#b42318',
          fillColor: '#f04438',
          fillOpacity: 0.9,
          weight: 2
        })
          .bindPopup(`${incident.title}<br>${this.typeLabel(incident.type)}`)
          .addTo(this.mapLayers!);
      });

    this.positions.slice(0, 8).forEach((position) => {
      const point: L.LatLngTuple = [position.latitude, position.longitude];
      bounds.push(point);
      L.circleMarker(point, {
        radius: 6,
        color: '#175cd3',
        fillColor: '#2e90fa',
        fillOpacity: 0.85,
        weight: 2
      })
        .bindPopup(`Vehicule<br>${position.speed} km/h`)
        .addTo(this.mapLayers!);
    });

    if (bounds.length > 1) {
      this.map.fitBounds(bounds, { padding: [28, 28], maxZoom: 14 });
    }

    this.updateDraftLocationMarker();
  }

  private focusCoordinates(latitude: number, longitude: number, zoom = 15) {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return;
    }

    const point: L.LatLngTuple = [latitude, longitude];
    this.draftLocationPoint = point;
    if (this.map) {
      this.map.flyTo(point, Math.max(this.map.getZoom(), zoom), {
        animate: true,
        duration: 0.5
      });
    }

    this.updateDraftLocationMarker(point);
  }

  private updateDraftLocationMarker(point?: L.LatLngTuple) {
    if (!this.map) {
      return;
    }

    const markerPoint = point ?? this.draftLocationPoint;
    this.draftLocationMarker?.remove();
    this.draftLocationMarker = undefined;

    if (!markerPoint) {
      return;
    }

    this.draftLocationMarker = L.circleMarker(markerPoint, {
      radius: 9,
      color: '#0f766e',
      fillColor: '#14b8a6',
      fillOpacity: 0.9,
      weight: 3
    }).addTo(this.map);
  }

  private levelColor(level: TrafficLevel) {
    return level === 'HIGH' ? '#d92d20' : level === 'MEDIUM' ? '#dc6803' : '#079455';
  }

  private blankToNull<T extends Record<string, unknown>>(value: T) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, item === '' ? null : item]));
  }
}
