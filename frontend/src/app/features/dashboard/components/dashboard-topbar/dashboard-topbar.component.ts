import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-dashboard-topbar',
  imports: [ButtonModule, TagModule, TooltipModule],
  templateUrl: './dashboard-topbar.component.html'
})
export class DashboardTopbarComponent {
  @Input() role = '';
  @Output() refreshRequested = new EventEmitter<void>();
}
