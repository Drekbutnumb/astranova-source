import { Routes } from '@angular/router';
import { PresentationPageComponent } from './pages/presentation-page.component';
import { DemoPageComponent } from './pages/demo-page.component';
import { CommandCenterPageComponent } from './pages/command-center-page.component';

export const routes: Routes = [
  { path: '', redirectTo: 'presentation', pathMatch: 'full' },
  { path: 'presentation', component: PresentationPageComponent },
  { path: 'command-center', component: CommandCenterPageComponent },
  { path: 'demo', component: DemoPageComponent },
  { path: '**', redirectTo: 'presentation' }
];
