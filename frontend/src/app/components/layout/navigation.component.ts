import { Component, Input, Output, EventEmitter, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <nav class="relative z-40 border-b border-white/10 backdrop-blur-xl bg-black/30">
      <div class="container mx-auto px-6 py-3">
        <div class="flex items-center justify-center gap-2 md:gap-4">
          <button
            (click)="pageChange.emit('presentation')"
            [class]="presentationClasses()">
            <span class="flex items-center gap-2">
              <i-lucide name="file-text" class="w-4 h-4"></i-lucide>
              <span class="hidden sm:inline">Presentation</span>
            </span>
          </button>
          
          <button
            (click)="pageChange.emit('command-center')"
            [class]="commandCenterClasses()">
            <span class="flex items-center gap-2">
              <i-lucide name="radio" class="w-4 h-4"></i-lucide>
              <span class="hidden sm:inline">Command Center</span>
              <span class="sm:hidden">Control</span>
            </span>
            <!-- Live indicator -->
            <span class="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          </button>
          
          <button
            (click)="pageChange.emit('demo')"
            [class]="demoClasses()">
            <span class="flex items-center gap-2">
              <i-lucide name="rocket" class="w-4 h-4"></i-lucide>
              <span class="hidden sm:inline">Functional Demo</span>
              <span class="sm:hidden">Demo</span>
            </span>
          </button>
        </div>
      </div>
    </nav>
  `
})
export class NavigationComponent {
  @Output() pageChange = new EventEmitter<string>();

  // Use signal for currentPage to avoid NG0100 errors
  private currentPageSignal = signal<string>('presentation');

  @Input() 
  set currentPage(value: string) {
    this.currentPageSignal.set(value);
  }
  get currentPage(): string {
    return this.currentPageSignal();
  }

  // Pre-computed classes using signals
  presentationClasses = computed(() => this.getButtonClasses('presentation'));
  commandCenterClasses = computed(() => this.getButtonClasses('command-center'));
  demoClasses = computed(() => this.getButtonClasses('demo'));

  private getButtonClasses(page: string): string {
    const baseClasses = 'relative px-4 md:px-6 py-2 rounded-lg transition-all duration-300';
    const current = this.currentPageSignal();
    
    if (current === page) {
      if (page === 'command-center') {
        return `${baseClasses} bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30 scale-105`;
      }
      return `${baseClasses} bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg shadow-purple-500/30`;
    }
    
    if (page === 'command-center') {
      return `${baseClasses} bg-gradient-to-r from-cyan-500/10 to-purple-500/10 text-cyan-400 border border-cyan-500/30 hover:border-cyan-500/50 hover:bg-cyan-500/20`;
    }
    
    return `${baseClasses} bg-white/5 hover:bg-white/10 text-gray-400`;
  }
}
