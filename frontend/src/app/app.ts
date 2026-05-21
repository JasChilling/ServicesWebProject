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
  private mapElement?: ElementRef<HTMLDivElement>;
  private map?: L.Map;
  private mapLayers?: L.LayerGroup;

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
    name: ['Berges du Lac 2', [Validators.required]],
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
    title: ['Accident leger', [Validators.required]],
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
      await this.api.recordPosition(this.positionForm.getRawValue());
      this.selectedVehicleId = this.positionForm.controls.vehicleId.value;
      this.positions = await this.api.vehiclePositions(this.selectedVehicleId);
      await this.refreshAll(false);
      this.notice = 'Position GPS enregistree.';
    });
  }

  async createZone() {
    await this.run(async () => {
      await this.api.createZone(this.zoneForm.getRawValue());
      await this.refreshAll(false);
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
      const { status: _status, ...input } = this.blankToNull(this.incidentForm.getRawValue());
      await this.api.declareIncident(input);
      await this.refreshAll(false);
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
    }).setView([36.8065, 10.1815], 12);
    L.control.zoom({ position: 'bottomright' }).addTo(this.map);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(this.map);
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
  }

  private levelColor(level: TrafficLevel) {
    return level === 'HIGH' ? '#d92d20' : level === 'MEDIUM' ? '#dc6803' : '#079455';
  }

  private blankToNull<T extends Record<string, unknown>>(value: T) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, item === '' ? null : item]));
  }
}
