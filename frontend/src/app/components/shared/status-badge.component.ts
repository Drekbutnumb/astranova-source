import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span [class]="getClasses()">
      @if (pulse) {
        <span class="w-2 h-2 rounded-full animate-pulse mr-1.5" [class]="getDotClass()"></span>
      }
      {{ status }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input() status: string = '';
  @Input() pulse: boolean = false;

  private statusConfig: Record<string, { bg: string; text: string; dot: string }> = {
    'SUCCESS': { bg: 'bg-green-500/20', text: 'text-green-400', dot: 'bg-green-400' },
    'READY': { bg: 'bg-green-500/20', text: 'text-green-400', dot: 'bg-green-400' },
    'ACTIVE': { bg: 'bg-green-500/20', text: 'text-green-400', dot: 'bg-green-400' },
    'SCHEDULED': { bg: 'bg-purple-500/20', text: 'text-purple-400', dot: 'bg-purple-400' },
    'PLANNED': { bg: 'bg-blue-500/20', text: 'text-blue-400', dot: 'bg-blue-400' },
    'INTEGRATION': { bg: 'bg-cyan-500/20', text: 'text-cyan-400', dot: 'bg-cyan-400' },
    'MAINTENANCE': { bg: 'bg-orange-500/20', text: 'text-orange-400', dot: 'bg-orange-400' },
    'FAIL': { bg: 'bg-red-500/20', text: 'text-red-400', dot: 'bg-red-400' },
    'SCRUBBED': { bg: 'bg-red-500/20', text: 'text-red-400', dot: 'bg-red-400' },
    'RETIRED': { bg: 'bg-gray-500/20', text: 'text-gray-400', dot: 'bg-gray-400' },
    'INACTIVE': { bg: 'bg-gray-500/20', text: 'text-gray-400', dot: 'bg-gray-400' }
  };

  getClasses(): string {
    const config = this.statusConfig[this.status?.toUpperCase()] || this.statusConfig['INACTIVE'];
    return `inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`;
  }

  getDotClass(): string {
    const config = this.statusConfig[this.status?.toUpperCase()] || this.statusConfig['INACTIVE'];
    return config.dot;
  }
}
