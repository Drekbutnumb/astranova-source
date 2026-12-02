import { ApplicationConfig, provideBrowserGlobalErrorListeners, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { LucideAngularModule, Rocket, Users, Shield, Radio, FileText, Layers, Cpu, Code, Sparkles, Globe, Database, Zap, GitBranch, Copy, Activity, BarChart3, Home, Calendar, CheckCircle, AlertTriangle, AlertCircle, Target, Satellite, PlusCircle, Loader2, Search, Filter, Eye, X, Info, Settings, MapPin, Clock, Wifi, Sliders, List, RefreshCw, Bell, PlayCircle, Check, AlertOctagon, Trash2, Server, Monitor, Brain } from 'lucide-angular';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    provideAnimations(),
    importProvidersFrom(LucideAngularModule.pick({ Rocket, Users, Shield, Radio, FileText, Layers, Cpu, Code, Sparkles, Globe, Database, Zap, GitBranch, Copy, Activity, BarChart3, Home, Calendar, CheckCircle, AlertTriangle, AlertCircle, Target, Satellite, PlusCircle, Loader2, Search, Filter, Eye, X, Info, Settings, MapPin, Clock, Wifi, Sliders, List, RefreshCw, Bell, PlayCircle, Check, AlertOctagon, Trash2, Server, Monitor, Brain }))
  ]
};
