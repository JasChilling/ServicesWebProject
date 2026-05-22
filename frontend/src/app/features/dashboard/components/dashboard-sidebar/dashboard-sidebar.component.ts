import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DashboardTab } from '../../dashboard.models';

@Component({
  selector: 'app-dashboard-sidebar',
  imports: [ButtonModule],
  templateUrl: './dashboard-sidebar.component.html'
})
export class DashboardSidebarComponent {
  @Input() activeTab: DashboardTab = 'overview';
  @Input() userName = '';
  @Output() tabChange = new EventEmitter<DashboardTab>();
  @Output() logoutRequested = new EventEmitter<void>();

  readonly tabs: Array<{ id: DashboardTab; label: string; icon: string }> = [
    { id: 'overview', label: 'Overview', icon: 'pi pi-chart-line' },
    { id: 'vehicles', label: 'Vehicules', icon: 'pi pi-car' },
    { id: 'traffic', label: 'Trafic', icon: 'pi pi-map-marker' },
    { id: 'incidents', label: 'Incidents', icon: 'pi pi-exclamation-triangle' },
    { id: 'notifications', label: 'Notifications', icon: 'pi pi-bell' }
  ];
}
