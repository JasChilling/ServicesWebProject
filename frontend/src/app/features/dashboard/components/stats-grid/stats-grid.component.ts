import { Component, Input } from '@angular/core';
import { DashboardStats } from '../../../../core/models';

@Component({
  selector: 'app-stats-grid',
  templateUrl: './stats-grid.component.html'
})
export class StatsGridComponent {
  @Input() stats: DashboardStats | null = null;
}
