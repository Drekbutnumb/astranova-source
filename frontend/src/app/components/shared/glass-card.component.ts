import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-glass-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [class]="getClasses()">
      <ng-content></ng-content>
    </div>
  `
})
export class GlassCardComponent {
  @Input() variant: 'default' | 'success' | 'danger' | 'warning' = 'default';
  @Input() className: string = '';
  @Input() padding: boolean = true;

  getClasses(): string {
    const baseClasses = 'rounded-2xl backdrop-blur-xl border shadow-xl transition-all duration-300';
    const paddingClass = this.padding ? 'p-6' : '';
    
    const variantClasses: Record<string, string> = {
      'default': 'bg-white/5 border-white/10',
      'success': 'bg-green-500/10 border-green-500/30',
      'danger': 'bg-red-500/10 border-red-500/30',
      'warning': 'bg-yellow-500/10 border-yellow-500/30'
    };

    return `${baseClasses} ${paddingClass} ${variantClasses[this.variant]} ${this.className}`;
  }
}
