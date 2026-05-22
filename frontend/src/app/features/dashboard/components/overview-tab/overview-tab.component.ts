import { Component, Input } from '@angular/core';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule } from 'primeng/tag';
import { TrafficZone } from '../../../../core/models';
import { levelSeverity } from '../../../../shared/domain/domain-formatters';

@Component({
  selector: 'app-overview-tab',
  imports: [ProgressBarModule, TagModule],
  templateUrl: './overview-tab.component.html'
})
export class OverviewTabComponent {
  @Input() zones: TrafficZone[] = [];

  readonly levelSeverity = levelSeverity;
}
