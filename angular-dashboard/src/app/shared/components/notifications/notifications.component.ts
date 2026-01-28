import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';

// Material imports
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { Notification, NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-notifications',
  imports: [CommonModule, MatIconModule, MatButtonModule],
  template: `
    <div class="notifications-container">
      <div 
        *ngFor="let notification of notifications$ | async; trackBy: trackByNotificationId"
        class="notification"
        [ngClass]="'notification-' + notification.type">
        
        <mat-icon class="notification-icon">
          {{ getIconForType(notification.type) }}
        </mat-icon>
        
        <span class="notification-message">{{ notification.message }}</span>
        
        <button 
          mat-icon-button 
          class="close-button"
          (click)="close(notification.id)">
          <mat-icon>close</mat-icon>
        </button>
      </div>
    </div>
  `,
  styles: [`
    .notifications-container {
      position: fixed;
      top: 80px;
      right: 1rem;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: 400px;
    }
    
    .notification {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      background: white;
      border-left: 4px solid;
      animation: slideIn 0.3s ease-out;
    }
    
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    .notification-success {
      border-left-color: #4caf50;
      background-color: #f1f8e9;
    }
    
    .notification-error {
      border-left-color: #f44336;
      background-color: #ffebee;
    }
    
    .notification-warning {
      border-left-color: #ff9800;
      background-color: #fff8e1;
    }
    
    .notification-info {
      border-left-color: #2196f3;
      background-color: #e3f2fd;
    }
    
    .notification-icon {
      flex-shrink: 0;
      font-size: 1.25rem;
    }
    
    .notification-success .notification-icon {
      color: #4caf50;
    }
    
    .notification-error .notification-icon {
      color: #f44336;
    }
    
    .notification-warning .notification-icon {
      color: #ff9800;
    }
    
    .notification-info .notification-icon {
      color: #2196f3;
    }
    
    .notification-message {
      flex: 1;
      font-size: 0.9rem;
      line-height: 1.4;
    }
    
    .close-button {
      flex-shrink: 0;
      width: 2rem;
      height: 2rem;
    }
    
    .close-button mat-icon {
      font-size: 1rem;
      color: rgba(0,0,0,0.5);
    }

    @media (max-width: 600px) {
      .notifications-container {
        right: 0.5rem;
        left: 0.5rem;
        max-width: none;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NotificationsComponent {
  notifications$: Observable<Notification[]>;

  constructor(private notificationService: NotificationService) {
    this.notifications$ = this.notificationService.notifications$;
  }

  trackByNotificationId(index: number, notification: Notification): string {
    return notification.id;
  }

  close(id: string): void {
    this.notificationService.remove(id);
  }

  getIconForType(type: string): string {
    switch (type) {
      case 'success': return 'check_circle';
      case 'error': return 'error';
      case 'warning': return 'warning';
      case 'info': return 'info';
      default: return 'info';
    }
  }
}