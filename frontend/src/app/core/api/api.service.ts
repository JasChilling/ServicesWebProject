import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import {
  AuthPayload,
  DashboardStats,
  Incident,
  IncidentStatus,
  IncidentType,
  NotificationItem,
  ReverseGeocodeResult,
  TrafficZone,
  User,
  Vehicle,
  VehiclePosition
} from '../models';

const API_BASE_URL = 'http://localhost:4000';
const API_URL = `${API_BASE_URL}/graphql`;
const SOCKET_URL = API_BASE_URL;

type GraphQlResponse<T> = {
  data?: T;
  errors?: Array<{ message: string }>;
};

export type RealtimeEvent = {
  name: string;
  payload: unknown;
};

@Injectable({ providedIn: 'root' })
export class ApiService {
  readonly token = signal(localStorage.getItem('traffic_token'));
  readonly user = signal<User | null>(this.readStoredUser());
  private socket?: Socket;

  constructor(private readonly http: HttpClient) {}

  setSession(payload: AuthPayload) {
    localStorage.setItem('traffic_token', payload.token);
    localStorage.setItem('traffic_user', JSON.stringify(payload.user));
    this.token.set(payload.token);
    this.user.set(payload.user);
  }

  logout() {
    localStorage.removeItem('traffic_token');
    localStorage.removeItem('traffic_user');
    this.token.set(null);
    this.user.set(null);
    this.socket?.disconnect();
    this.socket = undefined;
  }

  connectRealtime(onEvent: (event: RealtimeEvent) => void) {
    if (this.socket) {
      return;
    }

    this.socket = io(SOCKET_URL, { transports: ['websocket'] });
    ['vehicle:position', 'traffic:zone-updated', 'incident:changed', 'notification:new', 'notification:read'].forEach(
      (name) => {
        this.socket?.on(name, (payload) => onEvent({ name, payload }));
      }
    );
  }

  login(input: { email: string; password: string }) {
    return this.gql<{ login: AuthPayload }>(
      `mutation Login($input: LoginInput!) {
        login(input: $input) { token user { id name email role } }
      }`,
      { input }
    ).then((data) => data.login);
  }

  register(input: { name: string; email: string; password: string; role: string }) {
    return this.gql<{ register: AuthPayload }>(
      `mutation Register($input: RegisterInput!) {
        register(input: $input) { token user { id name email role } }
      }`,
      { input }
    ).then((data) => data.register);
  }

  me() {
    return this.gql<{ me: User | null }>(`query Me { me { id name email role } }`).then((data) => data.me);
  }

  stats() {
    return this.gql<{ stats: DashboardStats }>(
      `query Stats {
        stats {
          vehicles zones congestedZones activeIncidents unreadNotifications averageDensity
        }
      }`
    ).then((data) => data.stats);
  }

  vehicles() {
    return this.gql<{ vehicles: Vehicle[] }>(
      `query Vehicles {
        vehicles { id plateNumber type status description createdAt }
      }`
    ).then((data) => data.vehicles);
  }

  vehiclePositions(vehicleId: string) {
    return this.gql<{ vehiclePositions: VehiclePosition[] }>(
      `query VehiclePositions($vehicleId: ID!) {
        vehiclePositions(vehicleId: $vehicleId) {
          id vehicleId latitude longitude speed recordedAt
        }
      }`,
      { vehicleId }
    ).then((data) => data.vehiclePositions);
  }

  trafficZones() {
    return this.gql<{ trafficZones: TrafficZone[] }>(
      `query TrafficZones {
        trafficZones { id name latitude longitude radiusMeters density level }
      }`
    ).then((data) => data.trafficZones);
  }

  incidents(status?: IncidentStatus | null, type?: IncidentType | null) {
    return this.gql<{ incidents: Incident[] }>(
      `query Incidents($status: IncidentStatus, $type: IncidentType) {
        incidents(status: $status, type: $type) {
          id title type status description latitude longitude zoneId createdAt
        }
      }`,
      { status, type }
    ).then((data) => data.incidents);
  }

  notifications(unreadOnly = false) {
    return this.gql<{ notifications: NotificationItem[] }>(
      `query Notifications($unreadOnly: Boolean) {
        notifications(unreadOnly: $unreadOnly) {
          id userId title message read createdAt
        }
      }`,
      { unreadOnly }
    ).then((data) => data.notifications);
  }

  addVehicle(input: Record<string, unknown>) {
    return this.gql<{ addVehicle: Vehicle }>(
      `mutation AddVehicle($input: CreateVehicleInput!) {
        addVehicle(input: $input) { id plateNumber type status description createdAt }
      }`,
      { input }
    ).then((data) => data.addVehicle);
  }

  recordPosition(input: Record<string, unknown>) {
    return this.gql<{ recordVehiclePosition: VehiclePosition }>(
      `mutation RecordPosition($input: RecordPositionInput!) {
        recordVehiclePosition(input: $input) {
          id vehicleId latitude longitude speed recordedAt
        }
      }`,
      { input }
    ).then((data) => data.recordVehiclePosition);
  }

  createZone(input: Record<string, unknown>) {
    return this.gql<{ createTrafficZone: TrafficZone }>(
      `mutation CreateZone($input: CreateTrafficZoneInput!) {
        createTrafficZone(input: $input) {
          id name latitude longitude radiusMeters density level
        }
      }`,
      { input }
    ).then((data) => data.createTrafficZone);
  }

  updateDensity(zoneId: string, density: number) {
    return this.gql<{ updateTrafficDensity: TrafficZone }>(
      `mutation UpdateDensity($zoneId: ID!, $density: Int!) {
        updateTrafficDensity(zoneId: $zoneId, density: $density) {
          id name latitude longitude radiusMeters density level
        }
      }`,
      { zoneId, density }
    ).then((data) => data.updateTrafficDensity);
  }

  declareIncident(input: Record<string, unknown>) {
    return this.gql<{ declareIncident: Incident }>(
      `mutation DeclareIncident($input: CreateIncidentInput!) {
        declareIncident(input: $input) {
          id title type status description latitude longitude zoneId createdAt
        }
      }`,
      { input }
    ).then((data) => data.declareIncident);
  }

  updateIncidentStatus(id: string, status: IncidentStatus) {
    return this.gql<{ updateIncidentStatus: Incident }>(
      `mutation UpdateIncidentStatus($id: ID!, $status: IncidentStatus!) {
        updateIncidentStatus(id: $id, status: $status) {
          id title type status description latitude longitude zoneId createdAt
        }
      }`,
      { id, status }
    ).then((data) => data.updateIncidentStatus);
  }

  sendNotification(input: Record<string, unknown>) {
    return this.gql<{ sendNotification: NotificationItem }>(
      `mutation SendNotification($input: SendNotificationInput!) {
        sendNotification(input: $input) {
          id userId title message read createdAt
        }
      }`,
      { input }
    ).then((data) => data.sendNotification);
  }

  markNotificationRead(id: string) {
    return this.gql<{ markNotificationRead: NotificationItem }>(
      `mutation MarkRead($id: ID!) {
        markNotificationRead(id: $id) { id userId title message read createdAt }
      }`,
      { id }
    ).then((data) => data.markNotificationRead);
  }

  reverseGeocode(latitude: number, longitude: number) {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude)
    });

    return firstValueFrom(
      this.http.get<ReverseGeocodeResult>(`${API_BASE_URL}/geocoding/reverse?${params.toString()}`)
    );
  }

  private async gql<T>(query: string, variables: Record<string, unknown> = {}) {
    const token = this.token();
    const headers = token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : undefined;
    const response = await firstValueFrom(
      this.http.post<GraphQlResponse<T>>(API_URL, { query, variables }, { headers })
    );

    if (response.errors?.length) {
      throw new Error(response.errors[0].message);
    }

    if (!response.data) {
      throw new Error('Empty GraphQL response');
    }

    return response.data;
  }

  private readStoredUser() {
    const raw = localStorage.getItem('traffic_user');
    return raw ? (JSON.parse(raw) as User) : null;
  }
}
