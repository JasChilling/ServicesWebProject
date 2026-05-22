import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import {
  Incident,
  IncidentStatus,
  IncidentType,
  SelectOption
} from '../../../../core/models';
import { incidentTypeLabel, statusSeverity } from '../../../../shared/domain/domain-formatters';
import { LocationInputEvent, LocationTarget } from '../../../../shared/location/location.models';
import { IncidentForm, IncidentStatusChange } from '../../dashboard.models';

@Component({
  selector: 'app-incidents-tab',
  imports: [
    ButtonModule,
    CardModule,
    FormsModule,
    InputTextModule,
    ReactiveFormsModule,
    SelectModule,
    TableModule,
    TagModule,
    TextareaModule
  ],
  templateUrl: './incidents-tab.component.html'
})
export class IncidentsTabComponent {
  @Input({ required: true }) incidentForm!: IncidentForm;
  @Input() incidentLocationQuery = '';
  @Input() incidentStatusOptions: SelectOption<IncidentStatus>[] = [];
  @Input() incidentTypeOptions: SelectOption<IncidentType>[] = [];
  @Input() incidents: Incident[] = [];
  @Input() loading = false;
  @Input() zoneOptions: SelectOption[] = [];

  @Output() applyCoordinates = new EventEmitter<LocationTarget>();
  @Output() applyLocationInput = new EventEmitter<LocationInputEvent>();
  @Output() declareIncident = new EventEmitter<void>();
  @Output() locationQueryChange = new EventEmitter<LocationInputEvent>();
  @Output() updateStatus = new EventEmitter<IncidentStatusChange>();

  readonly incidentTypeLabel = incidentTypeLabel;
  readonly statusSeverity = statusSeverity;

  emitLocationInput(target: LocationTarget, event: Event) {
    this.applyLocationInput.emit({
      target,
      value: (event.target as HTMLInputElement).value
    });
  }

  emitStatusChange(incident: Incident, status: IncidentStatus) {
    this.updateStatus.emit({ incident, status });
  }
}
