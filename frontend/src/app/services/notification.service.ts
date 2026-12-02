import { Injectable, signal } from '@angular/core';
import { Notification } from '../models';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSignal = signal<Notification[]>([]);
  
  notifications = this.notificationsSignal.asReadonly();

  private addNotification(notification: Omit<Notification, 'id'>): void {
    const id = Date.now();
    const newNotification: Notification = { ...notification, id };
    
    this.notificationsSignal.update(notifications => [...notifications, newNotification]);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
      this.notificationsSignal.update(notifications => 
        notifications.filter(n => n.id !== id)
      );
    }, 5000);
  }

  showSuccess(message: string): void {
    this.addNotification({ type: 'success', message });
  }

  showError(message: string, details: string[] = []): void {
    this.addNotification({ type: 'error', message, details });
  }

  showWarning(message: string): void {
    this.addNotification({ type: 'warning', message });
  }

  showInfo(message: string): void {
    this.addNotification({ type: 'info', message });
  }

  dismiss(id: number): void {
    this.notificationsSignal.update(notifications => 
      notifications.filter(n => n.id !== id)
    );
  }
}
