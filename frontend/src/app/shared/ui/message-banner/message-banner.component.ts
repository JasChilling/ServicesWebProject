import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

type MessageSeverity = 'error' | 'success';

@Component({
  selector: 'app-message-banner',
  imports: [CommonModule],
  templateUrl: './message-banner.component.html'
})
export class MessageBannerComponent {
  @Input() text = '';
  @Input() severity: MessageSeverity = 'success';
}
