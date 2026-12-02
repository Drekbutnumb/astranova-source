import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';

import { SpaceBackgroundComponent } from './components/layout/space-background.component';
import { AnimatedHeaderComponent } from './components/layout/animated-header.component';
import { NavigationComponent } from './components/layout/navigation.component';
import { NotificationContainerComponent } from './components/shared/notification-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    LucideAngularModule,
    SpaceBackgroundComponent,
    AnimatedHeaderComponent,
    NavigationComponent,
    NotificationContainerComponent
  ],
  template: `
    <div class="min-h-screen bg-black text-white relative">
      <!-- Animated Space Background -->
      <app-space-background></app-space-background>
      
      <!-- Header -->
      <app-animated-header></app-animated-header>
      
      <!-- Navigation -->
      <app-navigation 
        [currentPage]="currentPage()"
        (pageChange)="onPageChange($event)">
      </app-navigation>
      
      <!-- Main Content -->
      <main class="relative transition-opacity duration-500"
            [class.opacity-0]="pageTransition()"
            [class.opacity-100]="!pageTransition()">
        <router-outlet></router-outlet>
      </main>
      
      <!-- Footer -->
      <footer class="relative z-30 border-t border-white/10 backdrop-blur-xl bg-black/30 mt-12">
        <div class="container mx-auto px-6 py-6">
          <div class="flex items-center justify-between flex-wrap gap-4">
            <div class="flex items-center gap-2 text-sm text-gray-400">
              <i-lucide name="shield" class="w-4 h-4"></i-lucide>
              <span>AstraNova Launch Systems © 2025</span>
            </div>
            <div class="flex items-center gap-4">
              <span class="text-xs text-gray-500">Spring Boot 3.2 • Angular 21 • MySQL 8.0</span>
              <div class="flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30">
                <i-lucide name="radio" class="w-3 h-3 text-green-400 animate-pulse"></i-lucide>
                <span class="text-xs text-green-400">System Online</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
      
      <!-- Notifications -->
      <app-notification-container></app-notification-container>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class AppComponent {
  currentPage = signal<string>('presentation');
  pageTransition = signal<boolean>(false);

  constructor(private router: Router) {
    const path = window.location.pathname.replace('/', '') || 'presentation';
    this.currentPage.set(path);
  }

  onPageChange(page: string): void {
    this.pageTransition.set(true);
    
    setTimeout(() => {
      this.currentPage.set(page);
      this.router.navigate([page]);
      this.pageTransition.set(false);
    }, 300);
  }
}
