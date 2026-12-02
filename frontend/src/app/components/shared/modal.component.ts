import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GlassCardComponent } from './glass-card.component';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, GlassCardComponent],
  template: `
    <div class="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
         (click)="onBackdropClick($event)">
      <app-glass-card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-fade-in">
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-xl font-bold text-cyan-400">{{ title }}</h3>
          <button (click)="close.emit()" 
                  class="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
            ✕
          </button>
        </div>
        
        <form (ngSubmit)="onSubmit($event)" class="space-y-4">
          <ng-content></ng-content>
          
          <div class="flex gap-2 justify-end pt-4 border-t border-white/10">
            <button type="button" 
                    (click)="close.emit()"
                    class="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors">
              Cancel
            </button>
            <button type="submit"
                    [disabled]="submitting"
                    class="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-black font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
              {{ submitting ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </form>
      </app-glass-card>
    </div>
  `
})
export class ModalComponent {
  @Input() title: string = '';
  @Input() submitting: boolean = false;
  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<Event>();

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('fixed')) {
      this.close.emit();
    }
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submit.emit(event);
  }
}
