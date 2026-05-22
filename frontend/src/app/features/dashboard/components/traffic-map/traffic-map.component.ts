import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  ViewChild
} from '@angular/core';
import * as L from 'leaflet';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { Incident, NotificationItem, TrafficZone, VehiclePosition } from '../../../../core/models';
import { incidentTypeLabel, levelColor } from '../../../../shared/domain/domain-formatters';
import { LocationSuggestion, MapPointSelection } from '../../../../shared/location/location.models';

@Component({
  selector: 'app-traffic-map',
  imports: [BadgeModule, ButtonModule, FormsModule, InputTextModule, TooltipModule],
  templateUrl: './traffic-map.component.html'
})
export class TrafficMapComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() incidents: Incident[] = [];
  @Input() locationSuggestions: LocationSuggestion[] = [];
  @Input() mapLocationQuery = '';
  @Input() notifications: NotificationItem[] = [];
  @Input() positions: VehiclePosition[] = [];
  @Input() zones: TrafficZone[] = [];

  @Output() applyLocation = new EventEmitter<string>();
  @Output() locationQueryChange = new EventEmitter<string>();
  @Output() pointSelected = new EventEmitter<MapPointSelection>();

  @ViewChild('mapCanvas', { static: true }) private readonly mapElement?: ElementRef<HTMLDivElement>;

  private readonly defaultCenter: L.LatLngTuple = [36.8065, 10.1815];
  private map?: L.Map;
  private mapLayers?: L.LayerGroup;
  private draftLocationMarker?: L.CircleMarker;
  private draftLocationPoint?: L.LatLngTuple;

  ngAfterViewInit() {
    queueMicrotask(() => this.initMap());
  }

  ngOnChanges() {
    this.renderMap();
  }

  ngOnDestroy() {
    this.map?.remove();
  }

  focusCoordinates(latitude: number, longitude: number, zoom = 15) {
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

  applyLocationFromEvent(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.applyLocation.emit(value);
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
      this.pointSelected.emit({
        latitude: event.latlng.lat,
        longitude: event.latlng.lng,
        label: this.formatCoordinateLabel(event.latlng.lat, event.latlng.lng)
      });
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
        color: levelColor(zone.level),
        fillColor: levelColor(zone.level),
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
          .bindPopup(`${incident.title}<br>${incidentTypeLabel(incident.type)}`)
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

  private formatCoordinateLabel(latitude: number, longitude: number) {
    return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
  }
}
