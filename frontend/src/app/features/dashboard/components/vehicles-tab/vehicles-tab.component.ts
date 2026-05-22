import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { SelectOption, Vehicle, VehiclePosition, VehicleStatus } from '../../../../core/models';
import { statusSeverity } from '../../../../shared/domain/domain-formatters';
import { LocationInputEvent, LocationTarget } from '../../../../shared/location/location.models';
import { PositionForm, VehicleForm } from '../../dashboard.models';

@Component({
  selector: 'app-vehicles-tab',
  imports: [
    ButtonModule,
    CardModule,
    CommonModule,
    FormsModule,
    InputTextModule,
    ReactiveFormsModule,
    SelectModule,
    TableModule,
    TagModule,
    TextareaModule
  ],
  templateUrl: './vehicles-tab.component.html'
})
export class VehiclesTabComponent {
  @Input({ required: true }) positionForm!: PositionForm;
  @Input({ required: true }) vehicleForm!: VehicleForm;
  @Input() loading = false;
  @Input() positionLocationQuery = '';
  @Input() positions: VehiclePosition[] = [];
  @Input() statusOptions: SelectOption<VehicleStatus>[] = [];
  @Input() vehicleOptions: SelectOption[] = [];
  @Input() vehicles: Vehicle[] = [];

  @Output() addVehicle = new EventEmitter<void>();
  @Output() applyCoordinates = new EventEmitter<LocationTarget>();
  @Output() applyLocationInput = new EventEmitter<LocationInputEvent>();
  @Output() locationQueryChange = new EventEmitter<LocationInputEvent>();
  @Output() recordPosition = new EventEmitter<void>();
  @Output() selectVehicle = new EventEmitter<string>();

  readonly statusSeverity = statusSeverity;

  emitLocationInput(target: LocationTarget, event: Event) {
    this.applyLocationInput.emit({
      target,
      value: (event.target as HTMLInputElement).value
    });
  }
}
