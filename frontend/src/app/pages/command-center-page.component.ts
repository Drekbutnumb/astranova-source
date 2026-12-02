import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { interval, Subscription, forkJoin } from 'rxjs';

import { ExtremeGlobeComponent } from '../components/globe/extreme-globe.component';
import { ApiService } from '../services/api.service';
import { NotificationService } from '../services/notification.service';
import { 
  CommandCenterData, Alert, Mission, Satellite, 
  LaunchSiteGlobeData, OrbitType 
} from '../models';

interface SystemControl {
  id: string;
  label: string;
  icon: string;
  status: 'ON' | 'OFF' | 'STANDBY';
  color: string;
}

interface QuickAction {
  id: string;
  label: string;
  icon: string;
  color: string;
  action: () => void;
}

@Component({
  selector: 'app-command-center-page',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, ExtremeGlobeComponent],
  template: `
    <div class="command-center min-h-screen relative overflow-hidden bg-black">
      <!-- SCAN LINES OVERLAY -->
      <div class="scan-lines pointer-events-none fixed inset-0 z-50"></div>
      
      <!-- GRID BACKGROUND -->
      <div class="grid-background fixed inset-0 z-0"></div>

      <!-- ═══════════════════ TOP STATUS BAR ═══════════════════ -->
      <header class="status-bar sticky top-0 z-40 backdrop-blur-xl bg-black/80 border-b border-cyan-500/30">
        <div class="flex items-center justify-between px-6 py-2">
          <!-- LEFT: System Status -->
          <div class="flex items-center gap-6">
            <div class="flex items-center gap-2">
              <div class="status-dot" [class]="getSystemStatusClass()"></div>
              <span class="text-xs text-gray-500 uppercase tracking-wider">System</span>
              <span class="text-sm font-mono font-bold" [class]="getSystemStatusTextClass()">
                {{ data()?.systemStatus?.overall || 'INITIALIZING' }}
              </span>
            </div>
            
            <div class="divider"></div>
            
            <div class="flex items-center gap-2">
              <i-lucide name="clock" class="w-4 h-4 text-cyan-500"></i-lucide>
              <span class="text-xs text-gray-500">UTC</span>
              <span class="text-sm font-mono text-cyan-400">{{ utcTime() }}</span>
            </div>
            
            <div class="divider"></div>
            
            <div class="flex items-center gap-2">
              <i-lucide name="map-pin" class="w-4 h-4 text-purple-500"></i-lucide>
              <span class="text-xs text-gray-500">LOCAL</span>
              <span class="text-sm font-mono text-purple-400">{{ localTime() }}</span>
            </div>
          </div>

          <!-- CENTER: Mission Title -->
          <div class="absolute left-1/2 transform -translate-x-1/2 flex items-center gap-3">
            <div class="w-2 h-2 bg-cyan-500 rotate-45 animate-pulse"></div>
            <h1 class="text-lg font-bold tracking-[0.3em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
              MISSION CONTROL
            </h1>
            <div class="w-2 h-2 bg-pink-500 rotate-45 animate-pulse"></div>
          </div>

          <!-- RIGHT: System Metrics -->
          <div class="flex items-center gap-6">
            <div class="metric-box">
              <i-lucide name="cpu" class="w-4 h-4 text-cyan-500"></i-lucide>
              <span class="text-xs text-gray-500">CPU</span>
              <div class="metric-bar">
                <div class="metric-fill bg-cyan-500" [style.width.%]="data()?.systemStatus?.cpuUsage || 0"></div>
              </div>
              <span class="text-xs font-mono text-cyan-400">{{ (data()?.systemStatus?.cpuUsage || 0).toFixed(0) }}%</span>
            </div>
            
            <div class="metric-box">
              <i-lucide name="database" class="w-4 h-4 text-purple-500"></i-lucide>
              <span class="text-xs text-gray-500">MEM</span>
              <div class="metric-bar">
                <div class="metric-fill bg-purple-500" [style.width.%]="data()?.systemStatus?.memoryUsage || 0"></div>
              </div>
              <span class="text-xs font-mono text-purple-400">{{ (data()?.systemStatus?.memoryUsage || 0).toFixed(0) }}%</span>
            </div>

            <div class="divider"></div>

            <div class="flex items-center gap-2">
              <i-lucide name="wifi" class="w-4 h-4 text-green-500"></i-lucide>
              <span class="text-xs font-mono text-green-400">{{ formatUptime(data()?.systemStatus?.uptimeSeconds || 0) }}</span>
            </div>
          </div>
        </div>
      </header>

      <!-- ═══════════════════ COUNTDOWN BAR ═══════════════════ -->
      @if (data()?.nextMission) {
        <div class="countdown-bar bg-gradient-to-r from-purple-900/30 via-black/50 to-cyan-900/30 border-b border-purple-500/20 px-6 py-4">
          <div class="flex items-center justify-center gap-12">
            <div class="text-center">
              <div class="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Next Mission</div>
              <div class="text-xl font-bold text-white tracking-wider">{{ data()?.nextMission?.code }}</div>
            </div>
            
            <div class="countdown-display">
              <div class="countdown-segment">
                <span class="countdown-value" [class]="countdownSeconds() > 0 ? 'text-cyan-400' : 'text-green-400'">
                  {{ countdownHours() }}
                </span>
                <span class="countdown-label">HRS</span>
              </div>
              <span class="countdown-colon">:</span>
              <div class="countdown-segment">
                <span class="countdown-value" [class]="countdownSeconds() > 0 ? 'text-cyan-400' : 'text-green-400'">
                  {{ countdownMinutes() }}
                </span>
                <span class="countdown-label">MIN</span>
              </div>
              <span class="countdown-colon">:</span>
              <div class="countdown-segment">
                <span class="countdown-value" [class]="countdownSeconds() > 0 ? 'text-cyan-400' : 'text-green-400'">
                  {{ countdownSecs() }}
                </span>
                <span class="countdown-label">SEC</span>
              </div>
            </div>

            <div class="flex gap-8">
              <div class="text-center">
                <div class="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Vehicle</div>
                <div class="text-lg font-bold text-purple-400">{{ data()?.nextMission?.rocketName || 'TBD' }}</div>
              </div>
              <div class="text-center">
                <div class="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Pad</div>
                <div class="text-lg font-bold text-cyan-400">{{ data()?.nextMission?.padCode || 'TBD' }}</div>
              </div>
            </div>
          </div>
        </div>
      }

      <!-- ═══════════════════ MAIN GRID ═══════════════════ -->
      <main class="main-grid p-4 grid grid-cols-12 gap-4">
        
        <!-- ══════ LEFT: 3D GLOBE (EXTREME) ══════ -->
        <section class="col-span-12 lg:col-span-6 xl:col-span-5">
          <div class="panel h-[600px]">
            <div class="panel-header">
              <div class="flex items-center gap-2">
                <i-lucide name="globe" class="w-4 h-4 text-cyan-400"></i-lucide>
                <span class="text-sm font-bold tracking-wider">GLOBAL OPERATIONS</span>
              </div>
              <div class="flex items-center gap-2 text-xs text-gray-500">
                <span>{{ data()?.launchSitesGlobe?.length || 0 }} Sites</span>
                <span>•</span>
                <span>{{ satellites().length }} Satellites</span>
              </div>
            </div>
            <div class="panel-content p-0 h-[calc(100%-48px)]">
              <app-extreme-globe
                [launchSites]="data()?.launchSitesGlobe || []"
                [orbitingSatellites]="satellites()"
                [activeMission]="nearestActiveMission()"
                (siteSelected)="onSiteSelected($event)"
                (missionCompleted)="onMissionCompleted($event)"
                (missionScrubbed)="onMissionScrubbed($event)"
                (launchModeExited)="onLaunchModeExited()">
              </app-extreme-globe>
            </div>
          </div>
        </section>

        <!-- ══════ CENTER: MISSIONS + CONTROLS ══════ -->
        <section class="col-span-12 lg:col-span-3 xl:col-span-4 space-y-4">
          
          <!-- ACTIVE MISSIONS -->
          <div class="panel">
            <div class="panel-header">
              <div class="flex items-center gap-2">
                <i-lucide name="rocket" class="w-4 h-4 text-purple-400"></i-lucide>
                <span class="text-sm font-bold tracking-wider">ACTIVE MISSIONS</span>
              </div>
              <span class="px-2 py-1 text-xs rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">
                {{ data()?.activeMissionStatuses?.length || 0 }} LIVE
              </span>
            </div>
            <div class="panel-content mission-cards-container">
              @for (mission of data()?.activeMissionStatuses || []; track mission.missionId) {
                <div class="mission-card" [class]="getMissionCardClass(mission.phase)">
                  <div class="flex items-center justify-between mb-2">
                    <span class="font-bold text-white">{{ mission.missionCode }}</span>
                    <span class="phase-badge" [class]="getMissionPhaseBadgeClass(mission.phase)">
                      {{ mission.phase.replace('_', ' ') }}
                    </span>
                  </div>
                  <div class="flex items-center gap-4 text-xs text-gray-400 mb-2">
                    <span class="flex items-center gap-1">
                      <i-lucide name="zap" class="w-3 h-3"></i-lucide>
                      {{ mission.rocketName }}
                    </span>
                    <span class="flex items-center gap-1">
                      <i-lucide name="map-pin" class="w-3 h-3"></i-lucide>
                      {{ mission.padCode }}
                    </span>
                  </div>
                  <div class="h-1.5 bg-black/50 rounded-full overflow-hidden">
                    <div class="h-full rounded-full transition-all duration-1000 bg-gradient-to-r"
                         [class]="getMissionProgressClass(mission.phase)"
                         [style.width.%]="mission.progressPercent">
                    </div>
                  </div>
                  <div class="mt-2 text-center">
                    <span class="font-mono text-xl tracking-wider" 
                          [class]="mission.secondsRemaining > 0 ? 'text-cyan-400' : 'text-green-400'">
                      {{ mission.countdownDisplay }}
                    </span>
                  </div>
                </div>
              } @empty {
                <div class="text-center py-8">
                  <i-lucide name="radio" class="w-12 h-12 mx-auto mb-3 text-gray-700"></i-lucide>
                  <p class="text-gray-500 text-sm">No active missions</p>
                </div>
              }
            </div>
          </div>

          <!-- QUICK ACTIONS -->
          <div class="panel">
            <div class="panel-header">
              <div class="flex items-center gap-2">
                <i-lucide name="zap" class="w-4 h-4 text-yellow-400"></i-lucide>
                <span class="text-sm font-bold tracking-wider">QUICK ACTIONS</span>
              </div>
            </div>
            <div class="panel-content grid grid-cols-2 gap-2">
              @for (action of quickActions; track action.id) {
                <button (click)="action.action()" 
                        class="quick-action-btn"
                        [style.--action-color]="action.color">
                  <i-lucide [name]="action.icon" class="w-4 h-4"></i-lucide>
                  <span class="text-xs">{{ action.label }}</span>
                </button>
              }
            </div>
          </div>

          <!-- SYSTEM CONTROLS -->
          <div class="panel">
            <div class="panel-header">
              <div class="flex items-center gap-2">
                <i-lucide name="sliders" class="w-4 h-4 text-cyan-400"></i-lucide>
                <span class="text-sm font-bold tracking-wider">SYSTEM CONTROLS</span>
              </div>
            </div>
            <div class="panel-content grid grid-cols-2 gap-2">
              @for (control of systemControls; track control.id) {
                <button (click)="toggleControl(control)" 
                        class="control-btn group"
                        [class]="getControlBtnClass(control)">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <i-lucide [name]="control.icon" class="w-4 h-4"></i-lucide>
                      <span class="text-xs">{{ control.label }}</span>
                    </div>
                    <div class="toggle-switch" [class]="control.status === 'ON' ? 'active' : ''">
                      <div class="toggle-knob"></div>
                    </div>
                  </div>
                </button>
              }
            </div>
          </div>
        </section>

        <!-- ══════ RIGHT: STATS + ALERTS ══════ -->
        <section class="col-span-12 lg:col-span-3 space-y-4">
          
          <!-- LIVE STATS -->
          <div class="panel">
            <div class="panel-header">
              <div class="flex items-center gap-2">
                <i-lucide name="bar-chart-3" class="w-4 h-4 text-green-400"></i-lucide>
                <span class="text-sm font-bold tracking-wider">LIVE STATISTICS</span>
              </div>
            </div>
            <div class="panel-content grid grid-cols-2 gap-3">
              <div class="stat-card">
                <div class="stat-value text-cyan-400">{{ data()?.totalMissions || 0 }}</div>
                <div class="stat-label">MISSIONS</div>
              </div>
              <div class="stat-card">
                <div class="stat-value text-green-400">{{ (data()?.successRate || 0).toFixed(0) }}%</div>
                <div class="stat-label">SUCCESS</div>
              </div>
              <div class="stat-card">
                <div class="stat-value text-purple-400">{{ data()?.totalRockets || 0 }}</div>
                <div class="stat-label">ROCKETS</div>
              </div>
              <div class="stat-card">
                <div class="stat-value text-yellow-400">{{ data()?.totalSatellites || 0 }}</div>
                <div class="stat-label">SATELLITES</div>
              </div>
            </div>
          </div>

          <!-- RESOURCES -->
          <div class="panel">
            <div class="panel-header">
              <div class="flex items-center gap-2">
                <i-lucide name="activity" class="w-4 h-4 text-cyan-400"></i-lucide>
                <span class="text-sm font-bold tracking-wider">RESOURCES</span>
              </div>
            </div>
            <div class="panel-content space-y-3">
              <div class="resource-bar">
                <div class="flex justify-between text-xs mb-1">
                  <span class="text-gray-400">Rockets Ready</span>
                  <span class="text-green-400">{{ data()?.rocketsReady || 0 }}/{{ data()?.totalRockets || 0 }}</span>
                </div>
                <div class="h-2 bg-black/50 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
                       [style.width.%]="data()?.totalRockets ? ((data()?.rocketsReady || 0) / data()!.totalRockets * 100) : 0">
                  </div>
                </div>
              </div>
              <div class="resource-bar">
                <div class="flex justify-between text-xs mb-1">
                  <span class="text-gray-400">Pads Active</span>
                  <span class="text-cyan-400">{{ data()?.padsActive || 0 }}/{{ data()?.totalPads || 0 }}</span>
                </div>
                <div class="h-2 bg-black/50 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-cyan-500 to-blue-400 rounded-full"
                       [style.width.%]="data()?.totalPads ? ((data()?.padsActive || 0) / data()!.totalPads * 100) : 0">
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- ALERTS -->
          <div class="panel">
            <div class="panel-header">
              <div class="flex items-center gap-2">
                <i-lucide name="alert-triangle" class="w-4 h-4 text-yellow-400"></i-lucide>
                <span class="text-sm font-bold tracking-wider">ALERTS</span>
              </div>
              @if ((data()?.criticalAlerts || 0) > 0) {
                <span class="px-2 py-1 text-xs rounded-full bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse">
                  {{ data()?.criticalAlerts }} CRITICAL
                </span>
              }
            </div>
            <div class="panel-content max-h-[180px] overflow-y-auto custom-scrollbar space-y-2">
              @for (alert of data()?.recentAlerts || []; track alert.id) {
                <div class="alert-item" [class]="getAlertClass(alert.severity)">
                  <div class="flex items-start gap-2">
                    <i-lucide [name]="getAlertIcon(alert.severity)" class="w-4 h-4 mt-0.5 flex-shrink-0"></i-lucide>
                    <div class="flex-1 min-w-0">
                      <div class="text-sm font-medium truncate">{{ alert.title }}</div>
                      <div class="text-xs text-gray-400 truncate">{{ alert.message }}</div>
                    </div>
                    <button (click)="resolveAlert(alert.id!)" class="text-xs px-2 py-1 rounded bg-white/10 hover:bg-white/20">
                      ✓
                    </button>
                  </div>
                </div>
              } @empty {
                <div class="text-center py-6">
                  <i-lucide name="check-circle" class="w-8 h-8 mx-auto mb-2 text-green-500"></i-lucide>
                  <p class="text-xs text-gray-500">All systems nominal</p>
                </div>
              }
            </div>
          </div>

          <!-- ACTIVITY FEED -->
          <div class="panel">
            <div class="panel-header">
              <div class="flex items-center gap-2">
                <i-lucide name="list" class="w-4 h-4 text-cyan-400"></i-lucide>
                <span class="text-sm font-bold tracking-wider">ACTIVITY</span>
              </div>
            </div>
            <div class="panel-content max-h-[120px] overflow-y-auto custom-scrollbar space-y-2">
              @for (event of data()?.recentActivity?.slice(0, 5) || []; track event.id) {
                <div class="activity-item">
                  <div class="activity-dot" [style.background]="event.color"></div>
                  <div class="flex-1 min-w-0">
                    <div class="text-xs text-white truncate">{{ event.title }}</div>
                    <div class="text-[10px] text-gray-500">{{ formatTimeAgo(event.createdDate) }}</div>
                  </div>
                </div>
              } @empty {
                <div class="text-center py-4 text-xs text-gray-500">No recent activity</div>
              }
            </div>
          </div>
        </section>
      </main>

      <!-- ═══════════════════ BOTTOM STATS BAR ═══════════════════ -->
      <footer class="bottom-bar fixed bottom-0 left-0 right-0 z-40 backdrop-blur-xl bg-black/80 border-t border-cyan-500/30 px-6 py-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-8">
            @for (stat of bottomStats(); track stat.label) {
              <div class="flex items-center gap-2">
                <i-lucide [name]="stat.icon" class="w-4 h-4" [style.color]="stat.color"></i-lucide>
                <span class="text-xs text-gray-500">{{ stat.label }}</span>
                <span class="text-sm font-mono font-bold" [style.color]="stat.color">{{ stat.value }}</span>
              </div>
            }
          </div>
          
          <div class="flex items-center gap-4">
            <span class="text-xs text-gray-500">Last Update: {{ lastUpdate() }}</span>
            <button (click)="refreshData()" 
                    [disabled]="loading()"
                    class="px-3 py-1 text-xs rounded bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 disabled:opacity-50 transition-colors flex items-center gap-2">
              <i-lucide name="refresh-cw" class="w-3 h-3" [class.animate-spin]="loading()"></i-lucide>
              REFRESH
            </button>
          </div>
        </div>
      </footer>

      <!-- SPACER FOR BOTTOM BAR -->
      <div class="h-16"></div>
    </div>
  `,
  styles: [`
    .command-center {
      font-family: 'Inter', 'Segoe UI', system-ui, sans-serif;
    }

    .scan-lines {
      background: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 2px, rgba(0, 255, 255, 0.03) 2px, rgba(0, 255, 255, 0.03) 4px);
      animation: scanlines 10s linear infinite;
    }
    @keyframes scanlines { 0% { background-position: 0 0; } 100% { background-position: 0 100vh; } }

    .grid-background {
      background-image: linear-gradient(rgba(6, 182, 212, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(6, 182, 212, 0.03) 1px, transparent 1px);
      background-size: 50px 50px;
    }

    .status-bar { box-shadow: 0 0 30px rgba(6, 182, 212, 0.1); }

    .status-dot { width: 8px; height: 8px; border-radius: 50%; animation: pulse-glow 2s ease-in-out infinite; }
    .status-dot.nominal { background: #10b981; box-shadow: 0 0 10px #10b981; }
    .status-dot.degraded { background: #f59e0b; box-shadow: 0 0 10px #f59e0b; }
    .status-dot.critical { background: #ef4444; box-shadow: 0 0 10px #ef4444; }
    @keyframes pulse-glow { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }

    .divider { width: 1px; height: 20px; background: linear-gradient(to bottom, transparent, rgba(6, 182, 212, 0.5), transparent); }

    .metric-box { display: flex; align-items: center; gap: 6px; }
    .metric-bar { width: 40px; height: 4px; background: rgba(255, 255, 255, 0.1); border-radius: 2px; overflow: hidden; }
    .metric-fill { height: 100%; border-radius: 2px; transition: width 0.5s ease; }

    .countdown-display { display: flex; align-items: center; gap: 4px; background: rgba(0, 0, 0, 0.5); padding: 12px 24px; border-radius: 8px; border: 1px solid rgba(6, 182, 212, 0.3); }
    .countdown-segment { display: flex; flex-direction: column; align-items: center; }
    .countdown-value { font-family: 'JetBrains Mono', monospace; font-size: 2rem; font-weight: 700; letter-spacing: 0.1em; text-shadow: 0 0 20px currentColor; }
    .countdown-label { font-size: 0.6rem; color: #6b7280; letter-spacing: 0.2em; }
    .countdown-colon { font-size: 2rem; font-weight: 700; color: rgba(6, 182, 212, 0.5); margin: 0 4px; animation: blink 1s step-end infinite; }
    @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }

    .panel { background: linear-gradient(135deg, rgba(6, 182, 212, 0.05) 0%, rgba(139, 92, 246, 0.05) 100%); border: 1px solid rgba(6, 182, 212, 0.2); border-radius: 12px; overflow: hidden; }
    .panel-header { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: rgba(0, 0, 0, 0.3); border-bottom: 1px solid rgba(6, 182, 212, 0.1); }
    .panel-content { padding: 16px; }

    .mission-card { background: linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, transparent 100%); border: 1px solid rgba(139, 92, 246, 0.3); border-radius: 8px; padding: 12px; transition: all 0.3s ease; }
    .mission-card:hover { border-color: rgba(139, 92, 246, 0.5); }
    .mission-card.liftoff { border-color: rgba(16, 185, 129, 0.5); background: linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, transparent 100%); }

    .phase-badge { font-size: 0.65rem; padding: 2px 8px; border-radius: 4px; font-weight: 600; }

    .control-btn { background: rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 8px; padding: 8px 12px; text-align: left; transition: all 0.3s ease; width: 100%; }
    .control-btn:hover { background: rgba(255, 255, 255, 0.05); border-color: rgba(6, 182, 212, 0.3); }
    .control-btn.active { border-color: rgba(16, 185, 129, 0.5); }

    .toggle-switch { width: 28px; height: 14px; background: rgba(255, 255, 255, 0.1); border-radius: 7px; position: relative; transition: all 0.3s ease; }
    .toggle-switch.active { background: rgba(16, 185, 129, 0.5); }
    .toggle-knob { width: 10px; height: 10px; background: white; border-radius: 50%; position: absolute; top: 2px; left: 2px; transition: all 0.3s ease; }
    .toggle-switch.active .toggle-knob { left: 16px; background: #10b981; }

    .quick-action-btn { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; padding: 12px; background: rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 8px; color: var(--action-color); transition: all 0.3s ease; cursor: pointer; position: relative; z-index: 10; }
    .quick-action-btn:hover { background: rgba(255, 255, 255, 0.1); border-color: var(--action-color); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3); }
    .quick-action-btn:active { transform: translateY(0); }

    .stat-card { background: rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 8px; padding: 12px; text-align: center; }
    .stat-value { font-family: 'JetBrains Mono', monospace; font-size: 1.25rem; font-weight: 700; text-shadow: 0 0 20px currentColor; }
    .stat-label { font-size: 0.55rem; color: #6b7280; letter-spacing: 0.1em; margin-top: 4px; }

    .alert-item { padding: 8px 12px; border-radius: 6px; border-left: 3px solid; }
    .alert-item.critical { background: rgba(239, 68, 68, 0.1); border-color: #ef4444; }
    .alert-item.warning { background: rgba(245, 158, 11, 0.1); border-color: #f59e0b; }
    .alert-item.info { background: rgba(6, 182, 212, 0.1); border-color: #06b6d4; }

    .activity-item { display: flex; align-items: center; gap: 8px; padding: 6px 0; border-bottom: 1px solid rgba(255, 255, 255, 0.05); }
    .activity-item:last-child { border-bottom: none; }
    .activity-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }

    .bottom-bar { box-shadow: 0 0 30px rgba(6, 182, 212, 0.1); }

    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.2); border-radius: 2px; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(6, 182, 212, 0.3); border-radius: 2px; }

    .resource-bar { padding: 4px 0; }

    /* Active missions panel fix */
    .mission-cards-container {
      max-height: 280px;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      scrollbar-width: thin;
      scrollbar-color: rgba(139, 92, 246, 0.4) rgba(0, 0, 0, 0.2);
    }
    .mission-cards-container::-webkit-scrollbar { width: 6px; }
    .mission-cards-container::-webkit-scrollbar-track { background: rgba(0, 0, 0, 0.2); border-radius: 3px; }
    .mission-cards-container::-webkit-scrollbar-thumb { 
      background: linear-gradient(to bottom, rgba(139, 92, 246, 0.5), rgba(6, 182, 212, 0.5)); 
      border-radius: 3px; 
    }
    .mission-cards-container::-webkit-scrollbar-thumb:hover { 
      background: linear-gradient(to bottom, rgba(139, 92, 246, 0.7), rgba(6, 182, 212, 0.7)); 
    }

    .mission-card {
      flex-shrink: 0;
      min-height: auto;
    }
  `]
})
export class CommandCenterPageComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  private notify = inject(NotificationService);
  private router = inject(Router);

  // State
  data = signal<CommandCenterData | null>(null);
  satellites = signal<Satellite[]>([]);
  loading = signal(false);
  lastUpdate = signal('--:--:--');
  
  // Time signals
  utcTime = signal('00:00:00');
  localTime = signal('00:00:00');
  
  // Countdown signals
  countdownSeconds = signal(0);
  countdownHours = signal('00');
  countdownMinutes = signal('00');
  countdownSecs = signal('00');

  // Subscriptions
  private timerSub?: Subscription;
  private dataSub?: Subscription;

  // System controls
  systemControls: SystemControl[] = [
    { id: 'scheduling', label: 'Scheduling', icon: 'calendar', status: 'ON', color: '#10b981' },
    { id: 'ai-engine', label: 'AI Engine', icon: 'cpu', status: 'ON', color: '#8b5cf6' },
    { id: 'alerts', label: 'Alert System', icon: 'bell', status: 'ON', color: '#f59e0b' },
    { id: 'telemetry', label: 'Telemetry', icon: 'activity', status: 'ON', color: '#06b6d4' },
    { id: 'auto-resolve', label: 'Auto-Resolve', icon: 'check-circle', status: 'OFF', color: '#6b7280' },
    { id: 'demo-mode', label: 'Demonstration', icon: 'database', status: 'OFF', color: '#ec4899' },
  ];

  // Quick actions
  quickActions: QuickAction[] = [
    { id: 'new-mission', label: 'New Mission', icon: 'plus-circle', color: '#10b981', action: () => this.router.navigate(['/demo'], { queryParams: { tab: 'missions', action: 'create' } }) },
    { id: 'ai-suggest', label: 'AI Suggest', icon: 'sparkles', color: '#8b5cf6', action: () => this.router.navigate(['/demo'], { queryParams: { tab: 'scheduler' } }) },
    { id: 'view-timeline', label: 'Timeline', icon: 'calendar', color: '#06b6d4', action: () => this.router.navigate(['/demo'], { queryParams: { tab: 'timeline' } }) },
    { id: 'clear-alerts', label: 'Clear Alerts', icon: 'check', color: '#f59e0b', action: () => this.clearAllAlerts() },
  ];

  // Computed
  nearestActiveMission = computed(() => {
    const missions = this.data()?.activeMissionStatuses || [];
    if (missions.length === 0) return null;
    // Find the mission closest to launch (smallest absolute secondsRemaining)
    return missions.reduce((nearest, current) => {
      const nearestDiff = Math.abs(nearest.secondsRemaining);
      const currentDiff = Math.abs(current.secondsRemaining);
      return currentDiff < nearestDiff ? current : nearest;
    });
  });

  bottomStats = computed(() => {
    const d = this.data();
    return [
      { label: 'MISSIONS', value: d?.totalMissions || 0, icon: 'rocket', color: '#06b6d4' },
      { label: 'SUCCESS', value: `${(d?.successRate || 0).toFixed(0)}%`, icon: 'check-circle', color: '#10b981' },
      { label: 'ROCKETS', value: `${d?.rocketsReady || 0}/${d?.totalRockets || 0}`, icon: 'zap', color: '#8b5cf6' },
      { label: 'PADS', value: `${d?.padsActive || 0}/${d?.totalPads || 0}`, icon: 'home', color: '#f59e0b' },
      { label: 'ALERTS', value: d?.activeAlerts || 0, icon: 'alert-triangle', color: '#ef4444' },
    ];
  });

  ngOnInit(): void {
    this.checkDemoStatus();
    this.loadData();
    this.loadSatellites();
    this.startTimers();
  }

  ngOnDestroy(): void {
    this.timerSub?.unsubscribe();
    this.dataSub?.unsubscribe();
  }

  loadData(): void {
    this.loading.set(true);
    this.api.getCommandCenterData().subscribe({
      next: (data) => {
        this.data.set(data);
        this.loading.set(false);
        this.lastUpdate.set(new Date().toLocaleTimeString());
      },
      error: (err) => {
        console.error('Failed to load command center data:', err);
        this.loading.set(false);
        this.loadFallbackData();
      }
    });
  }

  loadSatellites(): void {
    this.api.getSatellites().subscribe({
      next: (sats) => this.satellites.set(sats),
      error: (err) => console.error('Failed to load satellites:', err)
    });
  }

  loadFallbackData(): void {
    forkJoin({
      missions: this.api.getMissions(),
      rockets: this.api.getRockets(),
      pads: this.api.getPads(),
      sites: this.api.getLaunchSites()
    }).subscribe({
      next: (result) => {
        const fallback: Partial<CommandCenterData> = {
          totalMissions: result.missions.length,
          totalRockets: result.rockets.length,
          rocketsReady: result.rockets.filter(r => r.status === 'READY').length,
          totalPads: result.pads.length,
          padsActive: result.pads.filter(p => p.status === 'ACTIVE').length,
          successRate: 85,
          systemStatus: {
            overall: 'NOMINAL',
            schedulingOnline: true,
            databaseOnline: true,
            aiEngineOnline: true,
            alertSystemOnline: true,
            analyticsOnline: true,
            uptimeSeconds: 3600,
            cpuUsage: 23,
            memoryUsage: 45,
            activeConnections: 1
          },
          launchSitesGlobe: result.sites.map(s => ({
            id: s.id!,
            name: s.name,
            code: s.code,
            latitude: s.latitude || 28.5,
            longitude: s.longitude || -80.6,
            status: s.status || 'OPERATIONAL',
            activePads: s.activePads || 0,
            activeMissions: 0,
            timezone: s.timezone
          }))
        };
        this.data.set(fallback as CommandCenterData);
      },
      error: () => this.notify.showError('Failed to connect to server')
    });
  }

  refreshData(): void {
    this.loadData();
    this.loadSatellites();
  }

  startTimers(): void {
    this.updateTime();
    this.updateCountdown();
    
    this.timerSub = interval(1000).subscribe(() => {
      this.updateTime();
      this.updateCountdown();
    });

    this.dataSub = interval(30000).subscribe(() => this.loadData());
  }

  updateTime(): void {
    const now = new Date();
    this.utcTime.set(now.toUTCString().split(' ')[4]);
    this.localTime.set(now.toLocaleTimeString());
  }

  updateCountdown(): void {
    const next = this.data()?.nextMission;
    if (!next?.windowStart) {
      this.countdownSeconds.set(0);
      this.countdownHours.set('00');
      this.countdownMinutes.set('00');
      this.countdownSecs.set('00');
      return;
    }

    const target = new Date(next.windowStart).getTime();
    const diff = Math.floor((target - Date.now()) / 1000);
    
    this.countdownSeconds.set(diff);
    
    const absDiff = Math.abs(diff);
    this.countdownHours.set(Math.floor(absDiff / 3600).toString().padStart(2, '0'));
    this.countdownMinutes.set(Math.floor((absDiff % 3600) / 60).toString().padStart(2, '0'));
    this.countdownSecs.set((absDiff % 60).toString().padStart(2, '0'));
  }

  // Globe event handlers
  onSiteSelected(site: LaunchSiteGlobeData | null): void {
    if (site) {
      this.notify.showInfo(`Selected: ${site.name}`);
    }
  }

  onOrbitSelected(orbit: OrbitType | null): void {
    if (orbit) {
      this.notify.showInfo(`Viewing ${orbit} orbit`);
    }
  }

  onLaunchModeExited(): void {
    this.notify.showInfo('Exited launch view mode');
  }

  onMissionCompleted(event: {success: boolean, missionId: number}): void {
    const { success, missionId } = event;
    
    if (!missionId) {
      console.warn('Mission completed but no missionId provided');
      return;
    }

    const newStatus = success ? 'SUCCESS' : 'FAIL';
    
    // Update mission status in backend
    this.api.updateMissionStatus(missionId, newStatus).subscribe({
      next: (updatedMission) => {
        if (success) {
          this.notify.showSuccess(`🚀 Mission ${updatedMission.code || missionId} completed successfully!`);
        } else {
          this.notify.showError(`💥 Mission ${updatedMission.code || missionId} failed`);
        }
        
        // Create alert for mission completion
        this.api.createAlert({
          title: success ? 'Mission Success' : 'Mission Failure',
          message: `Mission ${updatedMission.code || missionId} ${success ? 'completed successfully' : 'has failed'}`,
          severity: success ? 'INFO' : 'CRITICAL',
          type: 'SYSTEM_WARNING',
          status: 'ACTIVE'
        }).subscribe();
        
        // Refresh data to update stats
        setTimeout(() => this.refreshData(), 1000);
      },
      error: (err) => {
        console.error('Failed to update mission status:', err);
        this.notify.showError('Failed to update mission status in database');
      }
    });
  }

  onMissionScrubbed(event: {missionId: number, reason: string}): void {
    const { missionId, reason } = event;
    
    if (!missionId) {
      console.warn('Mission scrubbed but no missionId provided');
      return;
    }

    // Update mission status in backend to SCRUBBED
    this.api.updateMissionStatus(missionId, 'SCRUBBED').subscribe({
      next: (updatedMission) => {
        this.notify.showWarning(`🚫 Mission ${updatedMission.code || missionId} scrubbed: ${reason}`);
        
        // Create alert for scrubbed mission
        this.api.createAlert({
          title: 'Launch Scrubbed',
          message: `Mission ${updatedMission.code || missionId} scrubbed: ${reason}`,
          severity: 'WARNING',
          type: 'SYSTEM_WARNING',
          status: 'ACTIVE'
        }).subscribe();
        
        // Refresh data to update stats
        setTimeout(() => this.refreshData(), 1000);
      },
      error: (err) => {
        console.error('Failed to update mission status:', err);
        this.notify.showError('Failed to update mission status in database');
      }
    });
  }

  // Controls
  toggleControl(control: SystemControl): void {
    // Handle demo mode specially - it triggers actual API calls
    if (control.id === 'demo-mode') {
      this.toggleDemoMode(control);
      return;
    }
    
    control.status = control.status === 'ON' ? 'OFF' : 'ON';
    this.notify.showSuccess(`${control.label} ${control.status === 'ON' ? 'enabled' : 'disabled'}`);
  }

  // Demo Mode Control
  private toggleDemoMode(control: SystemControl): void {
    const isEnabling = control.status === 'OFF';
    
    this.notify.showInfo(isEnabling ? 'Enabling demo mode...' : 'Disabling demo mode...');
    
    if (isEnabling) {
      this.api.enableDemoMode().subscribe({
        next: (result: { success: boolean; message: string; created: number }) => {
          if (result.success) {
            control.status = 'ON';
            this.notify.showSuccess(result.message);
            setTimeout(() => this.refreshData(), 500);
          } else {
            this.notify.showError(result.message || 'Failed to enable demo mode');
          }
        },
        error: (err: any) => {
          console.error('Demo mode toggle failed:', err);
          this.notify.showError('Failed to enable demo mode - check if backend is running');
        }
      });
    } else {
      this.api.disableDemoMode().subscribe({
        next: (result: { success: boolean; message: string; removed: number }) => {
          if (result.success) {
            control.status = 'OFF';
            this.notify.showSuccess(result.message);
            setTimeout(() => this.refreshData(), 500);
          } else {
            this.notify.showError(result.message || 'Failed to disable demo mode');
          }
        },
        error: (err: any) => {
          console.error('Demo mode toggle failed:', err);
          this.notify.showError('Failed to disable demo mode - check if backend is running');
        }
      });
    }
  }

  // Check demo mode status on init
  private checkDemoStatus(): void {
    this.api.getDemoStatus().subscribe({
      next: (status) => {
        const demoControl = this.systemControls.find(c => c.id === 'demo-mode');
        if (demoControl) {
          demoControl.status = status.active ? 'ON' : 'OFF';
        }
      },
      error: (err) => {
        console.warn('Demo status check failed (non-critical):', err);
        // Silently fail - demo status check is not critical
        // Default to OFF if we can't determine status
        const demoControl = this.systemControls.find(c => c.id === 'demo-mode');
        if (demoControl) {
          demoControl.status = 'OFF';
        }
      }
    });
  }

  // Alerts
  resolveAlert(id: number): void {
    this.api.resolveAlert(id).subscribe({
      next: () => {
        this.notify.showSuccess('Alert resolved');
        this.loadData();
      },
      error: () => this.notify.showError('Failed to resolve alert')
    });
  }

  clearAllAlerts(): void {
    const alerts = this.data()?.recentAlerts || [];
    if (alerts.length === 0) {
      this.notify.showInfo('No alerts to clear');
      return;
    }
    alerts.forEach(alert => {
      if (alert.id) this.api.resolveAlert(alert.id).subscribe();
    });
    this.notify.showSuccess('All alerts cleared');
    setTimeout(() => this.loadData(), 500);
  }

  // Utility methods
  formatUptime(seconds: number): string {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  }

  formatTimeAgo(date?: string): string {
    if (!date) return '';
    const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  }

  getSystemStatusClass(): string {
    const status = this.data()?.systemStatus?.overall || 'NOMINAL';
    return `status-dot ${status.toLowerCase()}`;
  }

  getSystemStatusTextClass(): string {
    const status = this.data()?.systemStatus?.overall || 'NOMINAL';
    switch (status) {
      case 'NOMINAL': return 'text-green-400';
      case 'DEGRADED': return 'text-yellow-400';
      case 'CRITICAL': return 'text-red-400';
      default: return 'text-gray-400';
    }
  }

  getMissionCardClass(phase: string): string {
    return phase === 'LIFTOFF' || phase === 'MAX_Q' ? 'mission-card liftoff' : 'mission-card';
  }

  getMissionPhaseBadgeClass(phase: string): string {
    const base = 'phase-badge ';
    switch (phase) {
      case 'PRE_LAUNCH': return base + 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
      case 'FINAL_COUNTDOWN': return base + 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30';
      case 'TERMINAL_COUNT': return base + 'bg-orange-500/20 text-orange-400 border border-orange-500/30';
      case 'LIFTOFF': return base + 'bg-green-500/20 text-green-400 border border-green-500/30 animate-pulse';
      case 'MAX_Q': return base + 'bg-purple-500/20 text-purple-400 border border-purple-500/30';
      default: return base + 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
    }
  }

  getMissionProgressClass(phase: string): string {
    switch (phase) {
      case 'LIFTOFF':
      case 'MAX_Q':
      case 'MISSION_COMPLETE':
        return 'from-green-500 to-emerald-400';
      case 'TERMINAL_COUNT':
        return 'from-orange-500 to-red-400';
      default:
        return 'from-purple-500 to-pink-400';
    }
  }

  getControlBtnClass(control: SystemControl): string {
    return control.status === 'ON' ? 'control-btn active' : 'control-btn';
  }

  getAlertClass(severity: string): string {
    switch (severity) {
      case 'CRITICAL':
      case 'EMERGENCY': return 'alert-item critical';
      case 'WARNING': return 'alert-item warning';
      default: return 'alert-item info';
    }
  }

  getAlertIcon(severity: string): string {
    switch (severity) {
      case 'CRITICAL':
      case 'EMERGENCY': return 'alert-octagon';
      case 'WARNING': return 'alert-triangle';
      default: return 'info';
    }
  }
}
