import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { ProgressBarModule } from 'primeng/progressbar';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { SelectOption, TrafficZone } from '../../../../core/models';
import { levelSeverity } from '../../../../shared/domain/domain-formatters';
import { LocationInputEvent, LocationTarget } from '../../../../shared/location/location.models';
import { DensityForm, ZoneForm } from '../../dashboard.models';

@Component({
  selector: 'app-traffic-tab',
  imports: [
    ButtonModule,
    CardModule,
    CommonModule,
    FormsModule,
    InputTextModule,
    ProgressBarModule,
    ReactiveFormsModule,
    SelectModule,
    TableModule,
    TagModule
  ],
  templateUrl: './traffic-tab.component.html'
})
export class TrafficTabComponent {
  @Input({ required: true }) densityForm!: DensityForm;
  @Input({ required: true }) zoneForm!: ZoneForm;
  @Input() loading = false;
  @Input() zoneLocationQuery = '';
  @Input() zoneOptions: SelectOption[] = [];
  @Input() zones: TrafficZone[] = [];

  @Output() applyCoordinates = new EventEmitter<LocationTarget>();
  @Output() applyLocationInput = new EventEmitter<LocationInputEvent>();
  @Output() createZone = new EventEmitter<void>();
  @Output() locationQueryChange = new EventEmitter<LocationInputEvent>();
  @Output() updateDensity = new EventEmitter<void>();

  readonly levelSeverity = levelSeverity;

  emitLocationInput(target: LocationTarget, event: Event) {
    this.applyLocationInput.emit({
      target,
      value: (event.target as HTMLInputElement).value
    });
  }
}
