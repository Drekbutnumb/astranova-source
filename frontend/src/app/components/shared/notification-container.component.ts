import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../services/notification.service';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-notification-container',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="fixed top-20 right-4 z-50 space-y-2">
      @for (notification of notificationService.notifications(); track notification.id) {
        <div [class]="getNotificationClasses(notification.type)" 
             class="animate-slide-in-right">
          <div class="flex items-start gap-3">
            @switch (notification.type) {
              @case ('success') {
                <i-lucide name="check-circle" class="w-5 h-5 text-green-400"></i-lucide>
              }
              @case ('error') {
                <i-lucide name="alert-circle" class="w-5 h-5 text-red-400"></i-lucide>
              }
              @case ('warning') {
                <i-lucide name="alert-triangle" class="w-5 h-5 text-yellow-400"></i-lucide>
              }
            }
            <div class="flex-1">
              <p class="text-white text-sm">{{ notification.message }}</p>
              @if (notification.details && notification.details.length > 0) {
                <ul class="mt-1 text-xs text-gray-300 space-y-0.5">
                  @for (detail of notification.details; track detail) {
                    <li>• {{ detail }}</li>
                  }
                </ul>
              }
            </div>
            <button (click)="notificationService.dismiss(notification.id)"
                    class="text-gray-400 hover:text-white transition-colors">
              ×
            </button>
          </div>
        </div>
      }
    </div>
  `
})
export class NotificationContainerComponent {
  notificationService = inject(NotificationService);

  getNotificationClasses(type: string): string {
    const baseClasses = 'p-4 rounded-lg backdrop-blur-xl border min-w-80';
    const typeClasses: Record<string, string> = {
      'success': 'bg-green-500/20 border-green-500/50',
      'error': 'bg-red-500/20 border-red-500/50',
      'warning': 'bg-yellow-500/20 border-yellow-500/50'
    };
    return `${baseClasses} ${typeClasses[type] || ''}`;
  }
}
