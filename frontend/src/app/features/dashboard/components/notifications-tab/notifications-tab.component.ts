import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { NotificationItem, UserRole } from '../../../../core/models';
import { NotificationForm } from '../../dashboard.models';

@Component({
  selector: 'app-notifications-tab',
  imports: [ButtonModule, CardModule, CommonModule, InputTextModule, ReactiveFormsModule, TextareaModule],
  templateUrl: './notifications-tab.component.html'
})
export class NotificationsTabComponent {
  @Input({ required: true }) notificationForm!: NotificationForm;
  @Input() loading = false;
  @Input() notifications: NotificationItem[] = [];
  @Input() userRole: UserRole | '' = '';

  @Output() markRead = new EventEmitter<NotificationItem>();
  @Output() sendNotification = new EventEmitter<void>();
}
