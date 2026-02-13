import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { trigger, transition, style, animate, state } from '@angular/animations';

interface Notification {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info' | 'ai-insight';
  title: string;
  message: string;
  timestamp: Date;
  icon: string;
  read: boolean;
  actionLabel?: string;
  actionCallback?: () => void;
}

@Component({
  selector: 'app-notification-center-r1',
  standalone: true,
  imports: [CommonModule],
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ transform: 'translateX(100%)', opacity: 0 ,
  changeDetection: ChangeDetectionStrategy.OnPush
}),
        animate('300ms ease-out', style({ transform: 'translateX(0)', opacity: 1 }))
      ]),
      transition(':leave', [
        animate('300ms ease-in', style({ transform: 'translateX(100%)', opacity: 0 }))
      ])
    ]),
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('200ms ease-out', style({ opacity: 1 }))
      ])
    ])
  ],
  template: `
    <div class="notification-center">
      <!-- Notification Bell Button -->
      <button class="notification-bell" (click)="togglePanel()" [class.has-unread]="unreadCount > 0">
        <span class="material-icons">notifications</span>
        <span class="notification-badge" *ngIf="unreadCount > 0">{{unreadCount}}</span>
      </button>

      <!-- Notification Panel -->
      <div class="notification-panel" *ngIf="isPanelOpen" @slideIn>
        <div class="panel-header">
          <div class="header-title">
            <span class="material-icons">notifications_active</span>
            <h3>AI Insights & Alerts</h3>
          </div>
          <div class="header-actions">
            <button class="btn-icon" (click)="markAllAsRead()" *ngIf="unreadCount > 0" title="Mark all as read">
              <span class="material-icons">done_all</span>
            </button>
            <button class="btn-icon" (click)="clearAll()" title="Clear all">
              <span class="material-icons">clear_all</span>
            </button>
            <button class="btn-icon" (click)="togglePanel()" title="Close">
              <span class="material-icons">close</span>
            </button>
          </div>
        </div>

        <div class="panel-body">
          <div class="notifications-list" *ngIf="notifications.length > 0">
            <div
              *ngFor="let notification of notifications"
              class="notification-item"
              [class.notification-unread]="!notification.read"
              [class]="'notification-' + notification.type"
              (click)="markAsRead(notification)"
              @fadeIn
            >
              <div class="notification-icon">
                <span class="material-icons">{{notification.icon}}</span>
              </div>
              <div class="notification-content">
                <div class="notification-header">
                  <h4 class="notification-title">{{notification.title}}</h4>
                  <span class="notification-time">{{getTimeAgo(notification.timestamp)}}</span>
                </div>
                <p class="notification-message">{{notification.message}}</p>
                <button
                  *ngIf="notification.actionLabel"
                  class="notification-action"
                  (click)="handleAction($event, notification)"
                >
                  {{notification.actionLabel}}
                </button>
              </div>
              <button class="btn-remove" (click)="removeNotification($event, notification)">
                <span class="material-icons">close</span>
              </button>
            </div>
          </div>

          <div class="empty-state" *ngIf="notifications.length === 0">
            <span class="material-icons">notifications_none</span>
            <p>No notifications</p>
          </div>
        </div>
      </div>

      <!-- Backdrop -->
      <div class="notification-backdrop" *ngIf="isPanelOpen" (click)="togglePanel()"></div>
    </div>
  `,
  styles: [`
    .notification-center {
      position: relative;
    }

    .notification-bell {
      position: relative;
      width: 40px;
      height: 40px;
      border-radius: 10px;
      border: 1px solid rgba(226, 232, 240, 0.8);
      background: white;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.3s ease;

      .material-icons {
        font-size: 22px;
        color: rgba(100, 116, 139, 0.8);
        transition: all 0.3s ease;
      }

      &:hover {
        background: rgba(59, 130, 246, 0.05);
        border-color: #3b82f6;

        .material-icons {
          color: #3b82f6;
        }
      }

      &.has-unread {
        .material-icons {
          color: #3b82f6;
          animation: bell-ring 2s ease-in-out infinite;
        }
      }
    }

    .notification-badge {
      position: absolute;
      top: -4px;
      right: -4px;
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
      border-radius: 10px;
      font-size: 11px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(239, 68, 68, 0.4);
    }

    .notification-panel {
      position: fixed;
      top: 70px;
      right: 20px;
      width: 420px;
      max-height: calc(100vh - 100px);
      background: white;
      border-radius: 16px;
      border: 1px solid rgba(226, 232, 240, 0.8);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
      z-index: 1000;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid rgba(226, 232, 240, 0.5);
      background: linear-gradient(135deg, rgba(249, 250, 251, 0.9) 0%, rgba(255, 255, 255, 0.9) 100%);
    }

    .header-title {
      display: flex;
      align-items: center;
      gap: 12px;

      .material-icons {
        font-size: 24px;
        color: #3b82f6;
      }

      h3 {
        font-size: 16px;
        font-weight: 600;
        color: #1e293b;
        margin: 0;
      }
    }

    .header-actions {
      display: flex;
      gap: 8px;
    }

    .btn-icon {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: none;
      background: transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;

      .material-icons {
        font-size: 18px;
        color: rgba(100, 116, 139, 0.7);
      }

      &:hover {
        background: rgba(226, 232, 240, 0.3);

        .material-icons {
          color: #1e293b;
        }
      }
    }

    .panel-body {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
    }

    .notifications-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .notification-item {
      display: flex;
      gap: 12px;
      padding: 16px;
      border-radius: 12px;
      border: 1px solid rgba(226, 232, 240, 0.6);
      background: white;
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;

      &:hover {
        background: rgba(248, 250, 252, 0.8);
        border-color: rgba(59, 130, 246, 0.3);
        transform: translateX(-2px);
      }

      &.notification-unread {
        background: rgba(239, 246, 255, 0.5);
        border-left: 3px solid #3b82f6;
      }

      &.notification-ai-insight {
        border-left-color: #8b5cf6;

        .notification-icon {
          background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
        }
      }

      &.notification-success {
        .notification-icon {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        }
      }

      &.notification-warning {
        .notification-icon {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        }
      }

      &.notification-error {
        .notification-icon {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
        }
      }
    }

    .notification-icon {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: var(--success-green);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      .material-icons {
        font-size: 22px;
        color: white;
      }
    }

    .notification-content {
      flex: 1;
      min-width: 0;
    }

    .notification-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
      margin-bottom: 6px;
    }

    .notification-title {
      font-size: 13px;
      font-weight: 600;
      color: #1e293b;
      margin: 0;
      line-height: 1.4;
    }

    .notification-time {
      font-size: 11px;
      color: rgba(100, 116, 139, 0.6);
      white-space: nowrap;
    }

    .notification-message {
      font-size: 12px;
      color: rgba(100, 116, 139, 0.9);
      margin: 0 0 8px 0;
      line-height: 1.5;
    }

    .notification-action {
      font-size: 11px;
      font-weight: 600;
      color: #3b82f6;
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
      text-decoration: underline;

      &:hover {
        color: #1e40af;
      }
    }

    .btn-remove {
      width: 24px;
      height: 24px;
      border-radius: 6px;
      border: none;
      background: transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      opacity: 0;
      transition: all 0.2s ease;

      .material-icons {
        font-size: 16px;
        color: rgba(100, 116, 139, 0.5);
      }

      &:hover {
        background: rgba(239, 68, 68, 0.1);

        .material-icons {
          color: #dc2626;
        }
      }
    }

    .notification-item:hover .btn-remove {
      opacity: 1;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      color: rgba(100, 116, 139, 0.5);

      .material-icons {
        font-size: 64px;
        margin-bottom: 16px;
      }

      p {
        font-size: 14px;
        margin: 0;
      }
    }

    .notification-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.1);
      z-index: 999;
    }

    @keyframes bell-ring {
      0%, 100% { transform: rotate(0deg); }
      10%, 30% { transform: rotate(15deg); }
      20%, 40% { transform: rotate(-15deg); }
      50% { transform: rotate(0deg); }
    }

    @media (max-width: 768px) {
      .notification-panel {
        right: 10px;
        left: 10px;
        width: auto;
      }
    }
  `]
})
export class NotificationCenterComponentR1 implements OnInit, OnDestroy {
  isPanelOpen: boolean = false;
  notifications: Notification[] = [];
  unreadCount: number = 0;

  ngOnInit(): void {
    // Add some sample notifications
    this.addSampleNotifications();
    this.updateUnreadCount();
  }

  ngOnDestroy(): void {}

  togglePanel(): void {
    this.isPanelOpen = !this.isPanelOpen;
  }

  markAsRead(notification: Notification): void {
    if (!notification.read) {
      notification.read = true;
      this.updateUnreadCount();
    }
  }

  markAllAsRead(): void {
    this.notifications.forEach(n => n.read = true);
    this.updateUnreadCount();
  }

  clearAll(): void {
    this.notifications = [];
    this.updateUnreadCount();
  }

  removeNotification(event: Event, notification: Notification): void {
    event.stopPropagation();
    this.notifications = this.notifications.filter(n => n.id !== notification.id);
    this.updateUnreadCount();
  }

  handleAction(event: Event, notification: Notification): void {
    event.stopPropagation();
    if (notification.actionCallback) {
      notification.actionCallback();
    }
    this.markAsRead(notification);
  }

  getTimeAgo(timestamp: Date): string {
    const seconds = Math.floor((new Date().getTime() - new Date(timestamp).getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }

  addNotification(notification: Notification): void {
    this.notifications.unshift(notification);
    this.updateUnreadCount();
  }

  private updateUnreadCount(): void {
    this.unreadCount = this.notifications.filter(n => !n.read).length;
  }

  private addSampleNotifications(): void {
    this.notifications = [
      {
        id: '1',
        type: 'ai-insight',
        title: 'AI Pattern Detected',
        message: 'Similar configuration change pattern detected that previously led to failures. Recommend immediate review.',
        timestamp: new Date(Date.now() - 2 * 60 * 1000),
        icon: 'psychology',
        read: false,
        actionLabel: 'View Details'
      },
      {
        id: '2',
        type: 'success',
        title: 'Recovery Complete',
        message: 'All 5 devices restored successfully. System validated and ready for production.',
        timestamp: new Date(Date.now() - 15 * 60 * 1000),
        icon: 'check_circle',
        read: false
      },
      {
        id: '3',
        type: 'warning',
        title: 'Backup Recommended',
        message: 'Device PLC-347 has not been backed up in 24 hours. Recommend immediate backup.',
        timestamp: new Date(Date.now() - 45 * 60 * 1000),
        icon: 'warning',
        read: true
      }
    ];
  }
}
