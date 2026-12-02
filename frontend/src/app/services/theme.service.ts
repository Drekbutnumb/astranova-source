import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private isDarkSignal = signal<boolean>(true);
  private isCompactSignal = signal<boolean>(false);
  
  isDark = this.isDarkSignal.asReadonly();
  isCompact = this.isCompactSignal.asReadonly();

  toggleTheme(): void {
    this.isDarkSignal.update(dark => !dark);
  }

  toggleCompact(): void {
    this.isCompactSignal.update(compact => !compact);
  }

  setDark(value: boolean): void {
    this.isDarkSignal.set(value);
  }

  setCompact(value: boolean): void {
    this.isCompactSignal.set(value);
  }
}
