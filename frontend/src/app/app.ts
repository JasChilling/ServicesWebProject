import { Component, inject } from '@angular/core';
import { ApiService } from './core/api/api.service';
import { AuthPageComponent } from './features/auth/auth-page/auth-page.component';
import { DashboardPageComponent } from './features/dashboard/dashboard-page/dashboard-page.component';

@Component({
  selector: 'app-root',
  imports: [AuthPageComponent, DashboardPageComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  readonly api = inject(ApiService);
}
