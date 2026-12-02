import { Component, OnInit, OnDestroy, inject, signal, computed, ElementRef, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { forkJoin } from 'rxjs';
import * as d3 from 'd3';

import { GlassCardComponent } from '../components/shared/glass-card.component';
import { StatusBadgeComponent } from '../components/shared/status-badge.component';
import { ApiService, handleApiError } from '../services/api.service';
import { NotificationService } from '../services/notification.service';
import { Mission, Rocket, Pad, Satellite, LaunchSite, ScheduleRequest, ScheduleSuggestion } from '../models';

@Component({
  selector: 'app-demo-page',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, GlassCardComponent, StatusBadgeComponent],
  template: `
    <div class="container mx-auto px-6 py-8">
      <!-- Tabs -->
      <div class="flex flex-wrap gap-2 mb-6">
        @for (tab of tabs; track tab.id) {
          <button (click)="switchTab(tab.id)" [class]="getTabClasses(tab.id)">
            <i-lucide [name]="tab.icon" class="w-4 h-4"></i-lucide>
            {{ tab.label }}
          </button>
        }
      </div>

      <!-- ==================== DASHBOARD TAB ==================== -->
      @if (activeTab() === 'dashboard') {
        <div class="grid lg:grid-cols-2 gap-6">
          <!-- Recent Missions -->
          <app-glass-card>
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-xl font-bold text-cyan-400 flex items-center gap-2">
                <i-lucide name="rocket" class="w-5 h-5"></i-lucide>
                Recent Missions
              </h3>
              <button (click)="switchTab('missions')" class="text-sm text-cyan-400 hover:text-cyan-300 hover:underline transition-all">
                View All →
              </button>
            </div>
            <div class="space-y-3">
              @for (mission of recentMissions(); track mission.id) {
                <button (click)="goToMission(mission)" class="w-full p-3 rounded-lg bg-white/5 hover:bg-white/10 hover:border-cyan-500/30 border border-transparent transition-all text-left cursor-pointer">
                  <div class="flex justify-between items-start">
                    <div>
                      <div class="font-semibold text-white">{{ mission.code }}</div>
                      <div class="text-sm text-gray-400 mt-1">
                        {{ formatDate(mission.windowStart) }} • {{ mission.rocket?.name || mission.rocketName || 'N/A' }}
                      </div>
                    </div>
                    <app-status-badge [status]="mission.status || 'PLANNED'" size="sm"></app-status-badge>
                  </div>
                </button>
              } @empty {
                <div class="text-center py-8 text-gray-400">No missions found</div>
              }
            </div>
          </app-glass-card>

          <!-- System Status -->
          <app-glass-card>
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-xl font-bold text-purple-400 flex items-center gap-2">
                <i-lucide name="activity" class="w-5 h-5"></i-lucide>
                System Status
              </h3>
              <button (click)="switchTab('resources')" class="text-sm text-purple-400 hover:text-purple-300 hover:underline transition-all">
                Manage →
              </button>
            </div>
            <div class="space-y-4">
              <button (click)="switchTab('resources')" class="w-full text-left p-2 -m-2 rounded-lg hover:bg-white/5 transition-all cursor-pointer">
                <div class="flex justify-between text-sm mb-1">
                  <span>Pad Utilization</span>
                  <span class="text-cyan-400">{{ padUtilization() }}%</span>
                </div>
                <div class="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-cyan-400 to-blue-500" [style.width.%]="padUtilization()"></div>
                </div>
              </button>
              <button (click)="switchTab('resources')" class="w-full text-left p-2 -m-2 rounded-lg hover:bg-white/5 transition-all cursor-pointer">
                <div class="flex justify-between text-sm mb-1">
                  <span>Rocket Readiness</span>
                  <span class="text-green-400">{{ rocketReadiness() }}%</span>
                </div>
                <div class="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-green-400 to-emerald-500" [style.width.%]="rocketReadiness()"></div>
                </div>
              </button>
              <button (click)="switchTab('resources')" class="w-full text-left p-2 -m-2 rounded-lg hover:bg-white/5 transition-all cursor-pointer">
                <div class="flex justify-between text-sm mb-1">
                  <span>Payload Capacity</span>
                  <span class="text-purple-400">{{ payloadCapacity() }}%</span>
                </div>
                <div class="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-purple-400 to-pink-500" [style.width.%]="payloadCapacity()"></div>
                </div>
              </button>
            </div>
          </app-glass-card>

          <!-- Quick Stats -->
          <app-glass-card className="lg:col-span-2">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-xl font-bold text-green-400 flex items-center gap-2">
                <i-lucide name="zap" class="w-5 h-5"></i-lucide>
                Quick Stats
              </h3>
              <button (click)="switchTab('analytics')" class="text-sm text-green-400 hover:text-green-300 hover:underline transition-all">
                Analytics →
              </button>
            </div>
            <div class="grid md:grid-cols-4 gap-4">
              <button (click)="switchTab('missions')" class="p-4 rounded-lg bg-white/5 hover:bg-white/10 hover:scale-105 transition-all text-left cursor-pointer border border-transparent hover:border-cyan-500/30">
                <div class="text-3xl font-bold text-cyan-400">{{ missions().length }}</div>
                <div class="text-sm text-gray-400 mt-1">Total Missions</div>
              </button>
              <button (click)="switchTab('resources')" class="p-4 rounded-lg bg-white/5 hover:bg-white/10 hover:scale-105 transition-all text-left cursor-pointer border border-transparent hover:border-purple-500/30">
                <div class="text-3xl font-bold text-purple-400">{{ pads().length }}</div>
                <div class="text-sm text-gray-400 mt-1">Launch Pads</div>
              </button>
              <button (click)="switchTab('resources')" class="p-4 rounded-lg bg-white/5 hover:bg-white/10 hover:scale-105 transition-all text-left cursor-pointer border border-transparent hover:border-orange-500/30">
                <div class="text-3xl font-bold text-orange-400">{{ rockets().length }}</div>
                <div class="text-sm text-gray-400 mt-1">Rockets</div>
              </button>
              <button (click)="switchTab('analytics')" class="p-4 rounded-lg bg-white/5 hover:bg-white/10 hover:scale-105 transition-all text-left cursor-pointer border border-transparent hover:border-green-500/30">
                <div class="text-3xl font-bold text-green-400">{{ successCount() }}</div>
                <div class="text-sm text-gray-400 mt-1">Successful Launches</div>
              </button>
            </div>
          </app-glass-card>
        </div>
      }

      <!-- ==================== MISSIONS TAB ==================== -->
      @if (activeTab() === 'missions') {
        <app-glass-card>
          <div class="flex items-center justify-between mb-6">
            <h3 class="text-xl font-bold text-cyan-400 flex items-center gap-2">
              <i-lucide name="rocket" class="w-5 h-5"></i-lucide>
              Mission Management
            </h3>
            <button (click)="openCreateMission()" class="px-4 py-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold hover:shadow-lg transition-all">
              <span class="flex items-center gap-2">
                <i-lucide name="plus-circle" class="w-4 h-4"></i-lucide>
                Create Mission
              </span>
            </button>
          </div>

          <!-- Search by ID -->
          <div class="flex flex-wrap gap-4 mb-4 p-4 rounded-lg bg-white/5 border border-white/10">
            <div class="flex-1 min-w-[200px]">
              <label class="block text-sm text-gray-400 mb-1">Search Mission by ID</label>
              <div class="flex gap-2">
                <input type="number" placeholder="Enter Mission ID..." [(ngModel)]="searchMissionId" class="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white" min="1">
                <button (click)="searchMissionById()" [disabled]="loading() || !searchMissionId" class="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold disabled:opacity-50 flex items-center gap-2">
                  <i-lucide name="search" class="w-4 h-4"></i-lucide>
                  Fetch
                </button>
              </div>
            </div>
          </div>

          <!-- Search Result -->
          @if (searchedMission()) {
            <div class="mb-4 p-4 rounded-lg bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border border-cyan-500/30">
              <div class="flex items-center justify-between mb-3">
                <h4 class="text-lg font-bold text-cyan-400 flex items-center gap-2">
                  <i-lucide name="check-circle" class="w-5 h-5"></i-lucide>
                  Mission Found: {{ searchedMission()!.code }}
                </h4>
                <button (click)="clearSearchedMission()" class="p-1 rounded bg-white/10 hover:bg-white/20">
                  <i-lucide name="x" class="w-4 h-4"></i-lucide>
                </button>
              </div>
              <div class="grid md:grid-cols-3 gap-4 text-sm">
                <div><span class="text-gray-400">ID:</span> <span class="text-white">{{ searchedMission()!.id }}</span></div>
                <div><span class="text-gray-400">Status:</span> <app-status-badge [status]="searchedMission()!.status || 'PLANNED'" size="sm"></app-status-badge></div>
                <div><span class="text-gray-400">Window Start:</span> <span class="text-white">{{ formatDateTime(searchedMission()!.windowStart) }}</span></div>
                <div><span class="text-gray-400">Window End:</span> <span class="text-white">{{ formatDateTime(searchedMission()!.windowEnd) }}</span></div>
                <div><span class="text-gray-400">Rocket:</span> <span class="text-purple-400">{{ searchedMission()!.rocketName || searchedMission()!.rocket?.name || 'N/A' }}</span></div>
                <div><span class="text-gray-400">Pad:</span> <span class="text-cyan-400">{{ searchedMission()!.padCode || searchedMission()!.pad?.code || 'N/A' }}</span></div>
                <div><span class="text-gray-400">Payload Mass:</span> <span class="text-white">{{ searchedMission()!.totalPayloadMass || searchedMission()!.payloadMass || 0 }} kg</span></div>
                <div><span class="text-gray-400">Orbit:</span> <span class="text-orange-400">{{ searchedMission()!.primaryOrbitType || searchedMission()!.orbit || 'N/A' }}</span></div>
              </div>
              <div class="mt-3 flex gap-2">
                <button (click)="editMission(searchedMission()!)" class="px-3 py-1 rounded bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 text-sm">Edit</button>
                <button (click)="populateApiTesterFromMission(searchedMission()!)" class="px-3 py-1 rounded bg-purple-500/20 hover:bg-purple-500/30 text-purple-400 text-sm">Send to API Tester</button>
              </div>
            </div>
          }

          <!-- Local Filter -->
          <div class="flex flex-wrap gap-4 mb-4">
            <div class="flex-1 min-w-[200px] relative">
              <i-lucide name="filter" class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"></i-lucide>
              <input type="text" placeholder="Filter loaded missions..." [(ngModel)]="searchTerm" class="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
            </div>
            <select [(ngModel)]="filterStatus" class="px-4 py-2 bg-black border border-white/10 rounded-lg text-white">
              <option value="ALL">All Status</option>
              <option value="PLANNED">Planned</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="READY">Ready</option>
              <option value="SUCCESS">Success</option>
              <option value="FAIL">Failed</option>
            </select>
            <select [(ngModel)]="sortBy" class="px-4 py-2 bg-black border border-white/10 rounded-lg text-white">
              <option value="windowStart">Sort by Date</option>
              <option value="code">Sort by Code</option>
            </select>
          </div>

          <!-- Missions Table -->
          <div class="overflow-x-auto">
            <table class="w-full">
              <thead>
                <tr class="border-b border-white/10">
                  <th class="text-left py-3 px-4 text-sm text-gray-400">Code</th>
                  <th class="text-left py-3 px-4 text-sm text-gray-400">Status</th>
                  <th class="text-left py-3 px-4 text-sm text-gray-400">Window Start</th>
                  <th class="text-left py-3 px-4 text-sm text-gray-400">Rocket</th>
                  <th class="text-left py-3 px-4 text-sm text-gray-400">Pad</th>
                  <th class="text-left py-3 px-4 text-sm text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (mission of filteredMissions(); track mission.id) {
                  <tr class="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td class="py-3 px-4 text-white">{{ mission.code }}</td>
                    <td class="py-3 px-4"><app-status-badge [status]="mission.status || 'PLANNED'" size="sm"></app-status-badge></td>
                    <td class="py-3 px-4 text-gray-300">{{ formatDateTime(mission.windowStart) }}</td>
                    <td class="py-3 px-4 text-gray-300">{{ mission.rocket?.name || mission.rocketName || 'N/A' }}</td>
                    <td class="py-3 px-4 text-gray-300">{{ mission.pad?.code || mission.padCode || 'N/A' }}</td>
                    <td class="py-3 px-4">
                      <div class="flex gap-2">
                        <button (click)="editMission(mission)" class="p-1 rounded bg-blue-500/20 hover:bg-blue-500/30 text-blue-400"><i-lucide name="eye" class="w-4 h-4"></i-lucide></button>
                        <button (click)="deleteMission(mission.id!)" class="p-1 rounded bg-red-500/20 hover:bg-red-500/30 text-red-400"><i-lucide name="x" class="w-4 h-4"></i-lucide></button>
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="6" class="text-center py-8 text-gray-400">No missions found</td></tr>
                }
              </tbody>
            </table>
          </div>
        </app-glass-card>

        <!-- Create Mission Modal -->
        @if (showCreateModal()) {
          <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
            <app-glass-card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-xl font-bold text-cyan-400">Create New Mission</h3>
                <button (click)="showCreateModal.set(false)" class="p-2 rounded-lg bg-white/5 hover:bg-white/10"><i-lucide name="x" class="w-5 h-5"></i-lucide></button>
              </div>
              <form (ngSubmit)="handleCreateMission()" class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Mission Name*</label>
                    <input type="text" required [(ngModel)]="newMission.missionName" name="missionName" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                  </div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Code (auto-generated)</label>
                    <input type="text" [(ngModel)]="newMission.code" name="code" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white" placeholder="MSN-2025-A1">
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Window Start*</label>
                    <input type="datetime-local" required [(ngModel)]="newMission.windowStart" name="windowStart" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                  </div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Window End*</label>
                    <input type="datetime-local" required [(ngModel)]="newMission.windowEnd" name="windowEnd" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Rocket*</label>
                    <select required [(ngModel)]="newMission.rocketId" name="rocketId" class="w-full px-3 py-2 bg-black text-white border border-gray-700 rounded-lg">
                      <option [ngValue]="null">Select rocket</option>
                      @for (rocket of rockets(); track rocket.id) {
                        <option [value]="rocket.id" [disabled]="rocket.status !== 'READY'">{{ rocket.name }} — {{ rocket.status }}</option>
                      }
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Launch Pad*</label>
                    <select required [(ngModel)]="newMission.padId" name="padId" class="w-full px-3 py-2 bg-black text-white border border-gray-700 rounded-lg">
                      <option [ngValue]="null">Select pad</option>
                      @for (pad of pads(); track pad.id) {
                        <option [value]="pad.id">{{ pad.name || pad.code }} ({{ pad.code }})</option>
                      }
                    </select>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Orbit Type*</label>
                    <select required [(ngModel)]="newMission.orbit" name="orbit" class="w-full px-3 py-2 bg-black text-white border border-gray-700 rounded-lg">
                      <option value="LEO">LEO - Low Earth Orbit</option>
                      <option value="MEO">MEO - Medium Earth Orbit</option>
                      <option value="GEO">GEO - Geostationary Orbit</option>
                      <option value="SSO">SSO - Sun-Synchronous Orbit</option>
                      <option value="GTO">GTO - Geostationary Transfer</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Payload Mass (kg)*</label>
                    <input type="number" required min="0" [(ngModel)]="newMission.payloadMass" name="payloadMass" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                  </div>
                </div>
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Customer*</label>
                  <input type="text" required [(ngModel)]="newMission.customer" name="customer" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                </div>
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Satellites</label>
                  <div class="max-h-32 overflow-y-auto space-y-2 p-2 bg-white/5 rounded-lg">
                    @for (sat of satellites(); track sat.id) {
                      <label class="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" [checked]="isSatelliteSelected(sat.id!)" (change)="toggleSatellite(sat.id!, $event)" class="rounded border-white/20">
                        <span class="text-sm">{{ sat.name }} ({{ sat.massKg }}kg)</span>
                      </label>
                    } @empty {
                      <div class="text-sm text-gray-400 text-center py-2">No satellites available</div>
                    }
                  </div>
                </div>
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Constraints</label>
                  <textarea [(ngModel)]="newMission.constraints" name="constraints" rows="3" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white" placeholder="Enter any mission constraints..."></textarea>
                </div>
                <div class="flex gap-3 pt-4">
                  <button type="submit" [disabled]="loading()" class="flex-1 py-3 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold disabled:opacity-50">
                    @if (loading()) { Creating... } @else { Create Mission }
                  </button>
                  <button type="button" (click)="showCreateModal.set(false)" class="px-6 py-3 rounded-lg bg-white/5 hover:bg-white/10 text-white">Cancel</button>
                </div>
              </form>
            </app-glass-card>
          </div>
        }

        <!-- Edit Mission Modal -->
        @if (showEditModal()) {
          <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
            <app-glass-card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-xl font-bold text-cyan-400">Edit Mission</h3>
                <button (click)="showEditModal.set(false)" class="p-2 rounded-lg bg-white/5 hover:bg-white/10"><i-lucide name="x" class="w-5 h-5"></i-lucide></button>
              </div>
              <form (ngSubmit)="handleUpdateMission()" class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Mission Name*</label>
                    <input type="text" required [(ngModel)]="selectedMission.missionName" name="missionName" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                  </div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Code*</label>
                    <input type="text" required [(ngModel)]="selectedMission.code" name="code" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Window Start*</label>
                    <input type="datetime-local" required [(ngModel)]="selectedMission.windowStart" name="windowStart" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                  </div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Window End*</label>
                    <input type="datetime-local" required [(ngModel)]="selectedMission.windowEnd" name="windowEnd" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Status</label>
                    <select [(ngModel)]="selectedMission.status" name="status" class="w-full px-3 py-2 bg-black text-white border border-gray-700 rounded-lg">
                      <option value="PLANNED">PLANNED</option>
                      <option value="SCHEDULED">SCHEDULED</option>
                      <option value="READY">READY</option>
                      <option value="SUCCESS">SUCCESS</option>
                      <option value="FAIL">FAIL</option>
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Orbit</label>
                    <select [(ngModel)]="selectedMission.orbit" name="orbit" class="w-full px-3 py-2 bg-black text-white border border-gray-700 rounded-lg">
                      <option value="LEO">LEO</option>
                      <option value="MEO">MEO</option>
                      <option value="GEO">GEO</option>
                      <option value="SSO">SSO</option>
                      <option value="GTO">GTO</option>
                    </select>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Rocket</label>
                    <select [(ngModel)]="selectedMission.rocketId" name="rocketId" class="w-full px-3 py-2 bg-black text-white border border-gray-700 rounded-lg">
                      <option [ngValue]="null">Select rocket</option>
                      @for (rocket of rockets(); track rocket.id) {
                        <option [value]="rocket.id">{{ rocket.name }}</option>
                      }
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Pad</label>
                    <select [(ngModel)]="selectedMission.padId" name="padId" class="w-full px-3 py-2 bg-black text-white border border-gray-700 rounded-lg">
                      <option [ngValue]="null">Select pad</option>
                      @for (pad of pads(); track pad.id) {
                        <option [value]="pad.id">{{ pad.code }}</option>
                      }
                    </select>
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Payload Mass (kg)</label>
                    <input type="number" [(ngModel)]="selectedMission.payloadMass" name="payloadMass" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                  </div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Customer</label>
                    <input type="text" [(ngModel)]="selectedMission.customer" name="customer" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                  </div>
                </div>
                <div class="flex gap-3 pt-4">
                  <button type="submit" [disabled]="loading()" class="flex-1 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold disabled:opacity-50">
                    @if (loading()) { Updating... } @else { Update Mission }
                  </button>
                  <button type="button" (click)="showEditModal.set(false)" class="px-6 py-3 rounded-lg bg-white/5 hover:bg-white/10 text-white">Cancel</button>
                </div>
              </form>
            </app-glass-card>
          </div>
        }
      }

      <!-- ==================== TIMELINE TAB ==================== -->
      @if (activeTab() === 'timeline') {
        <app-glass-card>
          <h3 class="text-xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
            <i-lucide name="calendar" class="w-5 h-5"></i-lucide>
            Mission Timeline (Gantt View)
          </h3>
          @if (loading()) {
            <div class="text-center py-12 text-gray-400">Loading timeline data...</div>
          } @else if (missions().length > 0) {
            <div #timelineContainer class="w-full" style="min-height: 400px; background: rgba(0,0,0,0.2); border-radius: 8px;"></div>
            <div class="flex gap-4 mt-4 justify-center flex-wrap">
              @for (status of ['SCHEDULED', 'PLANNED', 'READY', 'ACTIVE', 'SUCCESS', 'FAIL']; track status) {
                <div class="flex items-center gap-2">
                  <div [class]="'w-4 h-4 rounded ' + getStatusColor(status)"></div>
                  <span class="text-sm text-gray-400">{{ status }}</span>
                </div>
              }
            </div>
            <p class="text-center text-gray-500 text-sm mt-2">Hover over missions for details</p>
          } @else {
            <div class="text-center py-12 text-gray-400">
              <p>No mission data available for timeline visualization.</p>
              <p class="text-sm mt-2">Create missions with window dates and assigned pads to see them here.</p>
            </div>
          }
        </app-glass-card>
      }

      <!-- ==================== AI SCHEDULER TAB ==================== -->
      @if (activeTab() === 'scheduler') {
        <div class="grid lg:grid-cols-2 gap-6">
          <app-glass-card>
            <h3 class="text-xl font-bold text-purple-400 mb-4 flex items-center gap-2">
              <i-lucide name="sparkles" class="w-5 h-5"></i-lucide>
              AI Schedule Request
            </h3>
            <div class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Start Range*</label>
                  <input type="datetime-local" [(ngModel)]="scheduleRequest.startRange" class="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white">
                </div>
                <div>
                  <label class="block text-sm text-gray-400 mb-1">End Range*</label>
                  <input type="datetime-local" [(ngModel)]="scheduleRequest.endRange" class="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white">
                </div>
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Orbit Type*</label>
                <select [(ngModel)]="scheduleRequest.orbitType" class="w-full px-3 py-2 rounded-lg bg-black border border-white/10 text-white">
                  <option value="LEO">LEO - Low Earth Orbit</option>
                  <option value="MEO">MEO - Medium Earth Orbit</option>
                  <option value="GEO">GEO - Geostationary Orbit</option>
                  <option value="SSO">SSO - Sun-Synchronous Orbit</option>
                  <option value="GTO">GTO - Geostationary Transfer</option>
                </select>
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Select Satellites*</label>
                <div class="space-y-2 max-h-32 overflow-y-auto bg-white/5 p-2 rounded-lg">
                  @for (sat of satellites(); track sat.id) {
                    <label class="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" [checked]="isSchedulerSatelliteSelected(sat.id!)" (change)="toggleSchedulerSatellite(sat.id!, $event)" class="rounded border-white/20">
                      <span class="text-sm">{{ sat.name }} ({{ sat.massKg }}kg)</span>
                    </label>
                  } @empty {
                    <div class="text-sm text-gray-400 text-center py-2">No satellites available</div>
                  }
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Preferred Pad</label>
                  <select [(ngModel)]="scheduleRequest.preferredPadId" class="w-full px-3 py-2 rounded-lg bg-black border border-white/10 text-white">
                    <option [ngValue]="null">Auto-select</option>
                    @for (pad of pads(); track pad.id) {
                      <option [value]="pad.id">{{ pad.code }} - {{ pad.status }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Preferred Rocket</label>
                  <select [(ngModel)]="scheduleRequest.preferredRocketId" class="w-full px-3 py-2 rounded-lg bg-black border border-white/10 text-white">
                    <option [ngValue]="null">No preference</option>
                    @for (rocket of rockets(); track rocket.id) {
                      <option [value]="rocket.id">{{ rocket.name }} — {{ rocket.status }}</option>
                    }
                  </select>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Min Buffer (hours)</label>
                  <input type="number" min="1" [(ngModel)]="scheduleRequest.minBufferHours" class="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white">
                </div>
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Max Attempts</label>
                  <input type="number" min="1" max="50" [(ngModel)]="scheduleRequest.maxAttempts" class="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white">
                </div>
              </div>
              <button (click)="handleSuggest()" [disabled]="loading()" class="w-full py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold disabled:opacity-50">
                @if (loading()) { Analyzing... } @else { Get AI Suggestion }
              </button>
            </div>
          </app-glass-card>

          @if (suggestion()) {
            <app-glass-card [variant]="suggestion()!.feasible ? 'success' : 'danger'">
              <div class="flex items-center gap-2 mb-4">
                @if (suggestion()!.feasible) {
                  <i-lucide name="check-circle" class="w-5 h-5 text-green-400"></i-lucide>
                  <h3 class="text-xl font-bold text-green-400">Optimal Window Found</h3>
                } @else {
                  <i-lucide name="alert-triangle" class="w-5 h-5 text-red-400"></i-lucide>
                  <h3 class="text-xl font-bold text-red-400">No Feasible Window</h3>
                }
              </div>
              @if (suggestion()!.feasible) {
                <div class="space-y-2 text-sm">
                  <div class="flex justify-between py-2 border-b border-white/10">
                    <span class="text-gray-400">Score</span>
                    <span class="text-green-400 font-bold">{{ ((suggestion()!.score || 0) * 100).toFixed(1) }}%</span>
                  </div>
                  <div class="flex justify-between py-2 border-b border-white/10">
                    <span class="text-gray-400">Suggested Window</span>
                    <span class="text-white">{{ formatDateTime(suggestion()!.suggestedStart) }}</span>
                  </div>
                  <div class="flex justify-between py-2 border-b border-white/10">
                    <span class="text-gray-400">Pad</span>
                    <span class="text-cyan-400">{{ suggestion()!.padCode || 'N/A' }}</span>
                  </div>
                  <div class="flex justify-between py-2 border-b border-white/10">
                    <span class="text-gray-400">Rocket</span>
                    <span class="text-purple-400">{{ suggestion()!.rocketName || 'N/A' }}</span>
                  </div>
                </div>
                @if (suggestion()!.alternatives && suggestion()!.alternatives!.length > 0) {
                  <div class="mt-4 pt-4 border-t border-white/10">
                    <h4 class="text-sm font-semibold text-gray-400 mb-2">Alternative Windows</h4>
                    <div class="space-y-2">
                      @for (alt of suggestion()!.alternatives!.slice(0, 3); track $index) {
                        <div class="flex justify-between p-2 rounded bg-white/5 text-sm">
                          <span>{{ formatDateTime(alt.start) }}</span>
                          <span class="text-cyan-400">{{ (alt.score * 100).toFixed(1) }}%</span>
                        </div>
                      }
                    </div>
                  </div>
                }
                <button (click)="handleAutoBook()" [disabled]="loading()" class="w-full mt-4 py-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold disabled:opacity-50">
                  @if (loading()) { Booking... } @else { Auto-Book This Window }
                </button>
              } @else {
                <div class="text-center py-8">
                  <p class="text-white text-lg">{{ suggestion()!.message || 'No feasible window found' }}</p>
                  <p class="text-gray-400 text-sm mt-2">Try adjusting your constraints or time range</p>
                </div>
              }
            </app-glass-card>
          }
        </div>
      }

      <!-- ==================== RESOURCES TAB ==================== -->
      @if (activeTab() === 'resources') {
        <div class="space-y-8">
          <!-- Launch Sites -->
          <app-glass-card>
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-xl font-bold text-cyan-400">Launch Sites</h3>
              <button (click)="showCreateSite.set(true)" class="px-3 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-black font-medium">New Launch Site</button>
            </div>
            <div class="overflow-x-auto">
              <table class="min-w-full text-sm">
                <thead class="text-gray-400">
                  <tr>
                    <th class="text-left py-2 pr-4">Code</th>
                    <th class="text-left py-2 pr-4">Name</th>
                    <th class="text-left py-2 pr-4">Location</th>
                    <th class="text-left py-2 pr-4">Timezone</th>
                    <th class="text-left py-2 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (site of sites(); track site.id) {
                    <tr class="border-t border-white/10">
                      <td class="py-2 pr-4">{{ site.code }}</td>
                      <td class="py-2 pr-4">{{ site.name }}</td>
                      <td class="py-2 pr-4">{{ site.location || '-' }}</td>
                      <td class="py-2 pr-4">{{ site.timezone || '-' }}</td>
                      <td class="py-2 pr-4">{{ site.status || '-' }}</td>
                    </tr>
                  } @empty {
                    <tr><td class="py-4 text-gray-400" colspan="5">No launch sites</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </app-glass-card>

          <!-- Pads -->
          <app-glass-card>
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-xl font-bold text-purple-400">Pads</h3>
              <button (click)="showCreatePad.set(true)" class="px-3 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-black font-medium">New Pad</button>
            </div>
            <div class="overflow-x-auto">
              <table class="min-w-full text-sm">
                <thead class="text-gray-400">
                  <tr>
                    <th class="text-left py-2 pr-4">Code</th>
                    <th class="text-left py-2 pr-4">Name</th>
                    <th class="text-left py-2 pr-4">Site</th>
                    <th class="text-left py-2 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (pad of pads(); track pad.id) {
                    <tr class="border-t border-white/10">
                      <td class="py-2 pr-4">{{ pad.code }}</td>
                      <td class="py-2 pr-4">{{ pad.name }}</td>
                      <td class="py-2 pr-4">{{ pad.site?.name || pad.launchSite?.name || '-' }}</td>
                      <td class="py-2 pr-4">{{ pad.status || '-' }}</td>
                    </tr>
                  } @empty {
                    <tr><td class="py-4 text-gray-400" colspan="4">No pads</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </app-glass-card>

          <!-- Rockets -->
          <app-glass-card>
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-xl font-bold text-orange-400">Rockets</h3>
              <button (click)="showCreateRocket.set(true)" class="px-3 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-black font-medium">New Rocket</button>
            </div>
            <div class="overflow-x-auto">
              <table class="min-w-full text-sm">
                <thead class="text-gray-400">
                  <tr>
                    <th class="text-left py-2 pr-4">Code</th>
                    <th class="text-left py-2 pr-4">Name</th>
                    <th class="text-left py-2 pr-4">Home Site</th>
                    <th class="text-left py-2 pr-4">Capacity (kg)</th>
                    <th class="text-left py-2 pr-4">Status</th>
                    <th class="text-left py-2 pr-4">SSO (kg)</th>
                    <th class="text-left py-2 pr-4">LEO (kg)</th>
                    <th class="text-left py-2 pr-4">Fairing (m³)</th>
                  </tr>
                </thead>
                <tbody>
                  @for (rocket of rockets(); track rocket.id) {
                    <tr class="border-t border-white/10">
                      <td class="py-2 pr-4">{{ rocket.code }}</td>
                      <td class="py-2 pr-4">{{ rocket.name }}</td>
                      <td class="py-2 pr-4">{{ rocket.homeSite?.name || '-' }}</td>
                      <td class="py-2 pr-4">{{ rocket.capacityKg || '-' }}</td>
                      <td class="py-2 pr-4">{{ rocket.status || '-' }}</td>
                      <td class="py-2 pr-4">{{ rocket.maxPayloadSSO || '-' }}</td>
                      <td class="py-2 pr-4">{{ rocket.maxPayloadLEO || '-' }}</td>
                      <td class="py-2 pr-4">{{ rocket.fairingVolumeM3 || '-' }}</td>
                    </tr>
                  } @empty {
                    <tr><td class="py-4 text-gray-400" colspan="8">No rockets</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </app-glass-card>

          <!-- Satellites -->
          <app-glass-card>
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-xl font-bold text-green-400">Satellites</h3>
              <button (click)="showCreateSatellite.set(true)" class="px-3 py-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 text-black font-medium">New Satellite</button>
            </div>
            <div class="overflow-x-auto">
              <table class="min-w-full text-sm">
                <thead class="text-gray-400">
                  <tr>
                    <th class="text-left py-2 pr-4">Name</th>
                    <th class="text-left py-2 pr-4">Customer</th>
                    <th class="text-left py-2 pr-4">Mass (kg)</th>
                    <th class="text-left py-2 pr-4">Orbit</th>
                    <th class="text-left py-2 pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (sat of satellites(); track sat.id) {
                    <tr class="border-t border-white/10">
                      <td class="py-2 pr-4">{{ sat.name }}</td>
                      <td class="py-2 pr-4">{{ sat.customer || '-' }}</td>
                      <td class="py-2 pr-4">{{ sat.massKg || '-' }}</td>
                      <td class="py-2 pr-4">{{ sat.orbitType || '-' }}</td>
                      <td class="py-2 pr-4">
                        <button (click)="deleteSatellite(sat.id!)" class="p-1 rounded bg-red-500/20 hover:bg-red-500/30 text-red-400" title="Delete">
                          <i-lucide name="trash-2" class="w-4 h-4"></i-lucide>
                        </button>
                      </td>
                    </tr>
                  } @empty {
                    <tr><td class="py-4 text-gray-400" colspan="5">No satellites</td></tr>
                  }
                </tbody>
              </table>
            </div>
          </app-glass-card>
        </div>

        <!-- Resource Modals -->
        @if (showCreateSite()) {
          <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
            <app-glass-card className="max-w-2xl w-full">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-xl font-bold text-cyan-400">Create Launch Site</h3>
                <button (click)="showCreateSite.set(false)" class="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10">✕</button>
              </div>
              <form (ngSubmit)="createSite()" class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                  <div><label class="block text-sm text-gray-400 mb-1">Name*</label><input type="text" required [(ngModel)]="newSite.name" name="name" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"></div>
                  <div><label class="block text-sm text-gray-400 mb-1">Code*</label><input type="text" required [(ngModel)]="newSite.code" name="code" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"></div>
                  <div><label class="block text-sm text-gray-400 mb-1">Location</label><input type="text" [(ngModel)]="newSite.location" name="location" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"></div>
                  <div><label class="block text-sm text-gray-400 mb-1">Timezone</label><input type="text" [(ngModel)]="newSite.timezone" name="timezone" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white" placeholder="e.g., Africa/Tunis"></div>
                  <div class="col-span-2">
                    <label class="block text-sm text-gray-400 mb-1">Status</label>
                    <select [(ngModel)]="newSite.status" name="status" class="w-full px-3 py-2 bg-black border border-gray-700 rounded-lg text-white">
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="MAINTENANCE">MAINTENANCE</option>
                    </select>
                  </div>
                </div>
                <div class="flex gap-2 justify-end pt-2">
                  <button type="button" (click)="showCreateSite.set(false)" class="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20">Cancel</button>
                  <button type="submit" [disabled]="loading()" class="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-black font-medium">Save</button>
                </div>
              </form>
            </app-glass-card>
          </div>
        }

        @if (showCreatePad()) {
          <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
            <app-glass-card className="max-w-2xl w-full">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-xl font-bold text-cyan-400">Create Pad</h3>
                <button (click)="showCreatePad.set(false)" class="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10">✕</button>
              </div>
              <form (ngSubmit)="createPadFn()" class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                  <div><label class="block text-sm text-gray-400 mb-1">Name*</label><input type="text" required [(ngModel)]="newPad.name" name="name" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"></div>
                  <div><label class="block text-sm text-gray-400 mb-1">Code*</label><input type="text" required [(ngModel)]="newPad.code" name="code" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white" placeholder="PAD-A1"></div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Site*</label>
                    <select required [(ngModel)]="newPad.siteId" name="siteId" class="w-full px-3 py-2 bg-black border border-gray-700 rounded-lg text-white">
                      <option [ngValue]="null">Select Site</option>
                      @for (site of sites(); track site.id) {
                        <option [value]="site.id">{{ site.name }} ({{ site.code }})</option>
                      }
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Status</label>
                    <select [(ngModel)]="newPad.status" name="status" class="w-full px-3 py-2 bg-black border border-gray-700 rounded-lg text-white">
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="MAINTENANCE">MAINTENANCE</option>
                    </select>
                  </div>
                </div>
                <div class="flex gap-2 justify-end pt-2">
                  <button type="button" (click)="showCreatePad.set(false)" class="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20">Cancel</button>
                  <button type="submit" [disabled]="loading()" class="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-black font-medium">Save</button>
                </div>
              </form>
            </app-glass-card>
          </div>
        }

        @if (showCreateRocket()) {
          <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
            <app-glass-card className="max-w-2xl w-full">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-xl font-bold text-cyan-400">Create Rocket</h3>
                <button (click)="showCreateRocket.set(false)" class="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10">✕</button>
              </div>
              <form (ngSubmit)="createRocketFn()" class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                  <div><label class="block text-sm text-gray-400 mb-1">Name*</label><input type="text" required [(ngModel)]="newRocket.name" name="name" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"></div>
                  <div><label class="block text-sm text-gray-400 mb-1">Code*</label><input type="text" required [(ngModel)]="newRocket.code" name="code" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"></div>
                  <div><label class="block text-sm text-gray-400 mb-1">Capacity (kg)</label><input type="number" [(ngModel)]="newRocket.capacityKg" name="capacityKg" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"></div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Home Site</label>
                    <select [(ngModel)]="newRocket.homeSiteId" name="homeSiteId" class="w-full px-3 py-2 bg-black border border-gray-700 rounded-lg text-white">
                      <option [ngValue]="null">Select Site</option>
                      @for (site of sites(); track site.id) {
                        <option [value]="site.id">{{ site.name }} ({{ site.code }})</option>
                      }
                    </select>
                  </div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Status</label>
                    <select [(ngModel)]="newRocket.status" name="status" class="w-full px-3 py-2 bg-black border border-gray-700 rounded-lg text-white">
                      <option value="READY">READY</option>
                      <option value="INTEGRATION">INTEGRATION</option>
                      <option value="RETIRED">RETIRED</option>
                    </select>
                  </div>
                  <div><label class="block text-sm text-gray-400 mb-1">Max Payload SSO (kg)*</label><input type="number" required [(ngModel)]="newRocket.maxPayloadSSO" name="maxPayloadSSO" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"></div>
                  <div><label class="block text-sm text-gray-400 mb-1">Max Payload LEO (kg)*</label><input type="number" required [(ngModel)]="newRocket.maxPayloadLEO" name="maxPayloadLEO" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"></div>
                  <div><label class="block text-sm text-gray-400 mb-1">Fairing Volume (m³)*</label><input type="number" required [(ngModel)]="newRocket.fairingVolumeM3" name="fairingVolumeM3" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"></div>
                </div>
                <div class="flex gap-2 justify-end pt-2">
                  <button type="button" (click)="showCreateRocket.set(false)" class="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20">Cancel</button>
                  <button type="submit" [disabled]="loading()" class="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-black font-medium">Save</button>
                </div>
              </form>
            </app-glass-card>
          </div>
        }

        @if (showCreateSatellite()) {
          <div class="fixed inset-0 bg-black/70 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 overflow-y-auto">
            <app-glass-card className="max-w-2xl w-full">
              <div class="flex items-center justify-between mb-6">
                <h3 class="text-xl font-bold text-green-400">Create Satellite</h3>
                <button (click)="showCreateSatellite.set(false)" class="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10">✕</button>
              </div>
              <form (ngSubmit)="createSatelliteFn()" class="space-y-4">
                <div class="grid grid-cols-2 gap-4">
                  <div><label class="block text-sm text-gray-400 mb-1">Name*</label><input type="text" required [(ngModel)]="newSatellite.name" name="name" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white" placeholder="Starlink-42"></div>
                  <div><label class="block text-sm text-gray-400 mb-1">Customer*</label><input type="text" required [(ngModel)]="newSatellite.customer" name="customer" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white" placeholder="SpaceX"></div>
                  <div><label class="block text-sm text-gray-400 mb-1">Mass (kg)*</label><input type="number" required min="1" [(ngModel)]="newSatellite.massKg" name="massKg" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white" placeholder="260"></div>
                  <div>
                    <label class="block text-sm text-gray-400 mb-1">Orbit Type*</label>
                    <select required [(ngModel)]="newSatellite.orbitType" name="orbitType" class="w-full px-3 py-2 bg-black border border-gray-700 rounded-lg text-white">
                      <option value="LEO">LEO - Low Earth Orbit</option>
                      <option value="MEO">MEO - Medium Earth Orbit</option>
                      <option value="GEO">GEO - Geostationary Orbit</option>
                      <option value="SSO">SSO - Sun-Synchronous</option>
                      <option value="GTO">GTO - Geostationary Transfer</option>
                      <option value="HEO">HEO - Highly Elliptical</option>
                    </select>
                  </div>
                </div>
                <div class="flex gap-2 justify-end pt-2">
                  <button type="button" (click)="showCreateSatellite.set(false)" class="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20">Cancel</button>
                  <button type="submit" [disabled]="loading()" class="px-4 py-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 text-black font-medium">Create Satellite</button>
                </div>
              </form>
            </app-glass-card>
          </div>
        }
      }

      <!-- ==================== API TESTER TAB ==================== -->
      @if (activeTab() === 'api') {
        <div class="grid lg:grid-cols-2 gap-6">
          <app-glass-card>
            <h3 class="text-xl font-bold text-purple-400 mb-4 flex items-center gap-2">
              <i-lucide name="code" class="w-5 h-5"></i-lucide>
              API Request Builder
            </h3>
            <div class="space-y-4">
              <div>
                <label class="block text-sm text-gray-400 mb-1">Endpoint</label>
                <select [(ngModel)]="selectedEndpointIndex" (ngModelChange)="onEndpointIndexChange($event)" class="w-full px-3 py-2 bg-black border border-white/10 rounded-lg text-white">
                  <option [ngValue]="-1">Select endpoint...</option>
                  @for (ep of apiEndpoints; let i = $index; track i) {
                    <option [ngValue]="i">{{ ep.method }} {{ ep.value }} — {{ ep.label }}</option>
                  }
                </select>
              </div>
              @if (apiEndpoint.includes('{id}')) {
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Resource ID</label>
                  <input type="number" [(ngModel)]="apiResourceId" placeholder="Enter ID..." min="1" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                </div>
              }
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Method</label>
                  <select [(ngModel)]="apiMethod" class="w-full px-3 py-2 bg-black border border-white/10 rounded-lg text-white">
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="PATCH">PATCH</option>
                    <option value="DELETE">DELETE</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Content-Type</label>
                  <input type="text" value="application/json" readonly class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-400">
                </div>
              </div>
              @if (apiMethod !== 'GET') {
                <div>
                  <label class="block text-sm text-gray-400 mb-1">Request Body</label>
                  <textarea [(ngModel)]="apiBody" rows="10" class="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white font-mono text-sm" placeholder="Enter JSON body..."></textarea>
                </div>
              }
              <button (click)="sendApiRequest()" [disabled]="loading() || selectedEndpointIndex < 0" class="w-full py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold disabled:opacity-50">
                @if (loading()) { Sending... } @else { Send Request }
              </button>
            </div>
          </app-glass-card>

          @if (apiResponse()) {
            <app-glass-card [variant]="apiResponse()!.status >= 200 && apiResponse()!.status < 300 ? 'success' : 'danger'">
              <h3 class="text-xl font-bold mb-4 flex items-center gap-2" [class]="apiResponse()!.status >= 200 && apiResponse()!.status < 300 ? 'text-green-400' : 'text-red-400'">
                @if (apiResponse()!.status >= 200 && apiResponse()!.status < 300) {
                  <i-lucide name="check-circle" class="w-5 h-5"></i-lucide>
                } @else {
                  <i-lucide name="alert-triangle" class="w-5 h-5"></i-lucide>
                }
                Response
              </h3>
              <div class="space-y-4">
                <div class="flex items-center justify-between p-3 rounded-lg bg-white/5">
                  <div class="flex items-center gap-4">
                    <span [class]="'px-3 py-1 rounded-full text-sm font-semibold ' + (apiResponse()!.status >= 200 && apiResponse()!.status < 300 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400')">
                      {{ apiResponse()!.status }}
                    </span>
                    <span class="text-sm text-gray-400">{{ apiResponse()!.duration }}ms</span>
                  </div>
                  <button (click)="copyResponse()" class="p-2 rounded-lg bg-white/5 hover:bg-white/10">
                    <i-lucide name="copy" class="w-4 h-4"></i-lucide>
                  </button>
                </div>
                <div>
                  <h4 class="text-sm font-semibold text-gray-400 mb-2">Response Body</h4>
                  <pre class="p-4 rounded-lg bg-black/30 overflow-x-auto max-h-96 text-sm text-cyan-400">{{ apiResponse()!.data | json }}</pre>
                </div>
              </div>
            </app-glass-card>
          }
        </div>
      }

      <!-- ==================== ANALYTICS TAB ==================== -->
      @if (activeTab() === 'analytics') {
        <div class="grid lg:grid-cols-2 gap-6">
          <app-glass-card>
            <h3 class="text-xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
              <i-lucide name="bar-chart-3" class="w-5 h-5"></i-lucide>
              Mission Status Distribution
            </h3>
            <div class="grid grid-cols-2 gap-4">
              @for (s of missionStatusCounts(); track s.name) {
                <div class="text-center p-4 rounded-lg bg-white/5">
                  <div [class]="'text-3xl font-bold ' + s.color">{{ s.count }}</div>
                  <div class="text-sm text-gray-400 mt-1">{{ s.name }}</div>
                </div>
              }
            </div>
          </app-glass-card>

          <app-glass-card>
            <h3 class="text-xl font-bold text-purple-400 mb-4 flex items-center gap-2">
              <i-lucide name="activity" class="w-5 h-5"></i-lucide>
              Mission Summary
            </h3>
            <div class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div class="text-center p-4 rounded-lg bg-white/5">
                  <div class="text-3xl font-bold text-green-400">{{ getSuccessRate() }}%</div>
                  <div class="text-sm text-gray-400 mt-1">Success Rate</div>
                </div>
                <div class="text-center p-4 rounded-lg bg-white/5">
                  <div class="text-3xl font-bold text-cyan-400">{{ upcomingCount() }}</div>
                  <div class="text-sm text-gray-400 mt-1">Upcoming</div>
                </div>
                <div class="text-center p-4 rounded-lg bg-white/5">
                  <div class="text-3xl font-bold text-blue-400">{{ plannedCount() }}</div>
                  <div class="text-sm text-gray-400 mt-1">In Planning</div>
                </div>
                <div class="text-center p-4 rounded-lg bg-white/5">
                  <div class="text-3xl font-bold text-orange-400">{{ failedCount() }}</div>
                  <div class="text-sm text-gray-400 mt-1">Failed/Scrubbed</div>
                </div>
              </div>
            </div>
          </app-glass-card>

          <app-glass-card className="lg:col-span-2">
            <h3 class="text-xl font-bold text-green-400 mb-4 flex items-center gap-2">
              <i-lucide name="zap" class="w-5 h-5"></i-lucide>
              Resource Utilization
            </h3>
            <div class="grid md:grid-cols-2 gap-6">
              <div>
                <div class="flex justify-between text-sm mb-2">
                  <span>Rockets Ready</span>
                  <span class="text-green-400">{{ rocketsReady() }} / {{ rockets().length }}</span>
                </div>
                <div class="h-3 bg-white/10 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-green-500 to-emerald-500" [style.width.%]="getRocketReadyPercent()"></div>
                </div>
              </div>
              <div>
                <div class="flex justify-between text-sm mb-2">
                  <span>Pads Active</span>
                  <span class="text-cyan-400">{{ padsActive() }} / {{ pads().length }}</span>
                </div>
                <div class="h-3 bg-white/10 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-cyan-500 to-blue-500" [style.width.%]="getPadActivePercent()"></div>
                </div>
              </div>
            </div>
          </app-glass-card>
        </div>
      }
    </div>
  `
})
export class DemoPageComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('timelineContainer') timelineContainer!: ElementRef;
  
  private api = inject(ApiService);
  private notify = inject(NotificationService);
  private route = inject(ActivatedRoute);

  // State
  activeTab = signal<string>('dashboard');
  loading = signal<boolean>(false);

  missions = signal<Mission[]>([]);
  rockets = signal<Rocket[]>([]);
  pads = signal<Pad[]>([]);
  satellites = signal<Satellite[]>([]);
  sites = signal<LaunchSite[]>([]);

  // Mission filters
  searchTerm = '';
  filterStatus = 'ALL';
  sortBy = 'windowStart';

  // Modals
  showCreateModal = signal(false);
  showEditModal = signal(false);
  showCreateSite = signal(false);
  showCreatePad = signal(false);
  showCreateRocket = signal(false);
  showCreateSatellite = signal(false);

  // Forms
  newMission: any = { orbit: 'LEO', status: 'PLANNED', satelliteIds: [] };
  selectedMission: any = {};
  newSite: Partial<LaunchSite> = { status: 'ACTIVE' };
  newPad: Partial<Pad> = { status: 'ACTIVE' };
  newRocket: Partial<Rocket> = { status: 'READY', capacityKg: 0, maxPayloadSSO: 0, maxPayloadLEO: 0, fairingVolumeM3: 0 };
  newSatellite: Partial<Satellite> = { orbitType: 'LEO' };

  // AI Scheduler
  scheduleRequest: ScheduleRequest = {
    startRange: '', endRange: '', orbitType: 'LEO', satelliteIds: [],
    preferredPadId: null, preferredRocketId: null, minBufferHours: 12, maxAttempts: 10
  };
  suggestion = signal<ScheduleSuggestion | null>(null);

  // Search by ID
  searchMissionId: number | null = null;
  searchedMission = signal<Mission | null>(null);

  // API Tester
  selectedEndpointIndex: number = -1;
  apiEndpoint = '';
  apiMethod = 'GET';
  apiResourceId: number | null = null;
  apiBody = '';
  apiResponse = signal<{ status: number; data: any; duration: number } | null>(null);
  apiEndpoints = [
    { value: '/missions', label: 'List Missions', method: 'GET', body: null },
    { value: '/missions/{id}', label: 'Get Mission by ID', method: 'GET', body: null },
    { value: '/missions', label: 'Create Mission', method: 'POST', body: 'mission' },
    { value: '/missions/{id}', label: 'Update Mission', method: 'PUT', body: 'mission' },
    { value: '/missions/{id}/status', label: 'Update Mission Status', method: 'PATCH', body: 'status' },
    { value: '/missions/{id}/payloads', label: 'Attach Payloads', method: 'POST', body: 'payloads' },
    { value: '/rockets', label: 'List Rockets', method: 'GET', body: null },
    { value: '/rockets', label: 'Create Rocket', method: 'POST', body: 'rocket' },
    { value: '/pads', label: 'List Pads', method: 'GET', body: null },
    { value: '/pads', label: 'Create Pad', method: 'POST', body: 'pad' },
    { value: '/satellites', label: 'List Satellites', method: 'GET', body: null },
    { value: '/satellites', label: 'Create Satellite', method: 'POST', body: 'satellite' },
    { value: '/launch-sites', label: 'List Launch Sites', method: 'GET', body: null },
    { value: '/launch-sites', label: 'Create Launch Site', method: 'POST', body: 'launchSite' },
    { value: '/ai/schedule/suggest', label: 'AI Suggest', method: 'POST', body: 'schedule' },
    { value: '/ai/schedule/autobook', label: 'AI Auto-Book', method: 'POST', body: 'schedule' }
  ];

  tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: 'home' },
    { id: 'missions', label: 'Missions', icon: 'rocket' },
    { id: 'timeline', label: 'Timeline', icon: 'calendar' },
    { id: 'scheduler', label: 'AI Scheduler', icon: 'sparkles' },
    { id: 'resources', label: 'Resources', icon: 'database' },
    { id: 'api', label: 'API Tester', icon: 'code' },
    { id: 'analytics', label: 'Analytics', icon: 'bar-chart-3' }
  ];

  // Switch tab and trigger timeline redraw
  switchTab(tabId: string): void {
    this.activeTab.set(tabId);
    if (tabId === 'timeline') {
      setTimeout(() => this.drawTimeline(), 100);
    }
  }

  // Computed
  successCount = computed(() => this.missions().filter(m => m.status === 'SUCCESS').length);
  failedCount = computed(() => this.missions().filter(m => m.status === 'FAIL' || m.status === 'SCRUBBED').length);
  scheduledCount = computed(() => this.missions().filter(m => m.status === 'SCHEDULED').length);
  plannedCount = computed(() => this.missions().filter(m => m.status === 'PLANNED').length);
  upcomingCount = computed(() => this.missions().filter(m => m.status === 'SCHEDULED' || m.status === 'READY').length);
  rocketsReady = computed(() => this.rockets().filter(r => r.status === 'READY').length);
  padsActive = computed(() => this.pads().filter(p => p.status === 'ACTIVE').length);

  recentMissions = computed(() => {
    return [...this.missions()]
      .sort((a, b) => new Date(b.windowStart || 0).getTime() - new Date(a.windowStart || 0).getTime())
      .slice(0, 5);
  });

  padUtilization = computed(() => {
    const total = this.pads().length;
    const active = this.pads().filter(p => p.status === 'ACTIVE').length;
    return total > 0 ? Math.round((active / total) * 100) : 0;
  });

  rocketReadiness = computed(() => {
    const total = this.rockets().length;
    const ready = this.rockets().filter(r => r.status === 'READY').length;
    return total > 0 ? Math.round((ready / total) * 100) : 0;
  });

  payloadCapacity = computed(() => {
    const missions = this.missions();
    const samples = missions
      .map(m => {
        const payload = Number(m?.payloadMass);
        const cap = Number(m?.rocket?.maxPayloadLEO || m?.rocket?.capacityKg || 0);
        if (!Number.isFinite(payload) || !Number.isFinite(cap) || cap <= 0) return null;
        return Math.min(100, Math.round((payload / cap) * 100));
      })
      .filter(x => x !== null) as number[];
    if (samples.length === 0) return 0;
    return Math.round(samples.reduce((a, b) => a + b, 0) / samples.length);
  });

  missionStatusCounts = computed(() => {
    const m = this.missions();
    return [
      { name: 'Planned', count: m.filter(x => x.status === 'PLANNED').length, color: 'text-blue-400' },
      { name: 'Scheduled', count: m.filter(x => x.status === 'SCHEDULED').length, color: 'text-purple-400' },
      { name: 'Ready', count: m.filter(x => x.status === 'READY').length, color: 'text-cyan-400' },
      { name: 'Success', count: m.filter(x => x.status === 'SUCCESS').length, color: 'text-green-400' },
      { name: 'Failed', count: m.filter(x => x.status === 'FAIL' || x.status === 'SCRUBBED').length, color: 'text-red-400' }
    ];
  });

  filteredMissions = computed(() => {
    let filtered = this.missions();
    if (this.filterStatus !== 'ALL') {
      filtered = filtered.filter(m => m.status === this.filterStatus);
    }
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(m => 
        m.code?.toLowerCase().includes(term) || 
        m.missionName?.toLowerCase().includes(term) ||
        m.name?.toLowerCase().includes(term)
      );
    }
    // Sort
    filtered = [...filtered].sort((a, b) => {
      if (this.sortBy === 'windowStart') {
        return new Date(b.windowStart || 0).getTime() - new Date(a.windowStart || 0).getTime();
      } else if (this.sortBy === 'code') {
        return (a.code || '').localeCompare(b.code || '');
      }
      return 0;
    });
    return filtered;
  });

  ngOnInit(): void {
    this.loadData();
    
    // Handle query params from quick actions
    this.route.queryParams.subscribe(params => {
      if (params['tab']) {
        this.switchTab(params['tab']);
      }
      if (params['action'] === 'create' && params['tab'] === 'missions') {
        // Wait for data to load, then open create modal
        setTimeout(() => this.openCreateMission(), 500);
      }
    });
  }

  ngAfterViewInit(): void {
    // Timeline will be drawn when tab is active
  }

  ngOnDestroy(): void {}

  loadData(): void {
    this.loading.set(true);
    forkJoin({
      missions: this.api.getMissions(),
      rockets: this.api.getRockets(),
      pads: this.api.getPads(),
      satellites: this.api.getSatellites(),
      sites: this.api.getLaunchSites()
    }).subscribe({
      next: (data) => {
        this.missions.set(data.missions);
        this.rockets.set(data.rockets);
        this.pads.set(data.pads);
        this.satellites.set(data.satellites);
        this.sites.set(data.sites);
        this.loading.set(false);
        // Draw timeline if on that tab
        setTimeout(() => this.drawTimeline(), 100);
      },
      error: (err) => {
        const error = handleApiError(err);
        this.notify.showError(error.message);
        this.loading.set(false);
      }
    });
  }

  getTabClasses(tabId: string): string {
    const base = 'px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300';
    return this.activeTab() === tabId
      ? `${base} bg-gradient-to-r from-cyan-500 to-purple-500 text-white shadow-lg`
      : `${base} bg-white/5 text-gray-400 hover:bg-white/10`;
  }

  formatDate(date?: string): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
  }

  formatDateTime(date?: string): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString();
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      'SCHEDULED': 'bg-purple-500',
      'PLANNED': 'bg-blue-500',
      'READY': 'bg-green-500',
      'ACTIVE': 'bg-cyan-500',
      'SUCCESS': 'bg-emerald-500',
      'FAILED': 'bg-red-500',
      'FAIL': 'bg-red-500'
    };
    return colors[status] || 'bg-gray-500';
  }

  // Satellite selection helpers
  isSatelliteSelected(satId: number): boolean {
    return this.newMission.satelliteIds?.includes(satId) || false;
  }

  toggleSatellite(satId: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (!this.newMission.satelliteIds) this.newMission.satelliteIds = [];
    if (checked) {
      this.newMission.satelliteIds.push(satId);
    } else {
      this.newMission.satelliteIds = this.newMission.satelliteIds.filter((id: number) => id !== satId);
    }
  }

  isSchedulerSatelliteSelected(satId: number): boolean {
    return this.scheduleRequest.satelliteIds?.includes(satId) || false;
  }

  toggleSchedulerSatellite(satId: number, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked) {
      this.scheduleRequest.satelliteIds = [...this.scheduleRequest.satelliteIds, satId];
    } else {
      this.scheduleRequest.satelliteIds = this.scheduleRequest.satelliteIds.filter(id => id !== satId);
    }
  }

  // Mission CRUD
  openCreateMission(): void {
    this.newMission = { orbit: 'LEO', status: 'PLANNED', satelliteIds: [] };
    this.showCreateModal.set(true);
  }

  handleCreateMission(): void {
    const rocket = this.rockets().find(r => r.id === Number(this.newMission.rocketId));
    if (rocket && rocket.status !== 'READY') {
      this.notify.showError('Rocket must be in READY status');
      return;
    }

    this.loading.set(true);
    const code = `MSN-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const payload: Partial<Mission> = {
      code,
      missionName: this.newMission.missionName || 'Unnamed Mission',
      windowStart: this.newMission.windowStart,
      windowEnd: this.newMission.windowEnd,
      status: 'PLANNED' as const,
      orbit: this.newMission.orbit || 'LEO',
      payloadMass: this.newMission.payloadMass ? Number(this.newMission.payloadMass) : 0,
      customer: this.newMission.customer || 'Unknown',
      constraints: this.newMission.constraints,
      rocketId: this.newMission.rocketId ? Number(this.newMission.rocketId) : undefined,
      padId: this.newMission.padId ? Number(this.newMission.padId) : undefined,
      satelliteIds: this.newMission.satelliteIds || []
    };

    this.api.createMission(payload).subscribe({
      next: () => {
        this.notify.showSuccess(`Mission ${code} created successfully!`);
        this.showCreateModal.set(false);
        this.loadData();
      },
      error: (err) => {
        const error = handleApiError(err);
        this.notify.showError(error.message, error.details);
        this.loading.set(false);
      }
    });
  }

  goToMission(mission: Mission): void {
    this.switchTab('missions');
    this.searchMissionId = mission.id!;
    this.searchMissionById();
  }

  editMission(mission: Mission): void {
    this.selectedMission = { ...mission, rocketId: mission.rocket?.id, padId: mission.pad?.id };
    this.showEditModal.set(true);
  }

  handleUpdateMission(): void {
    this.loading.set(true);
    const payload: Partial<Mission> = {
      missionName: this.selectedMission.missionName,
      code: this.selectedMission.code,
      windowStart: this.selectedMission.windowStart,
      windowEnd: this.selectedMission.windowEnd,
      status: this.selectedMission.status,
      orbit: this.selectedMission.orbit,
      payloadMass: this.selectedMission.payloadMass ? Number(this.selectedMission.payloadMass) : 0,
      customer: this.selectedMission.customer,
      rocketId: this.selectedMission.rocketId ? Number(this.selectedMission.rocketId) : undefined,
      padId: this.selectedMission.padId ? Number(this.selectedMission.padId) : undefined
    };

    this.api.updateMission(this.selectedMission.id, payload).subscribe({
      next: () => {
        this.notify.showSuccess('Mission updated successfully!');
        this.showEditModal.set(false);
        this.loadData();
      },
      error: (err) => {
        const error = handleApiError(err);
        this.notify.showError(error.message, error.details);
        this.loading.set(false);
      }
    });
  }

  deleteMission(id: number): void {
    if (!confirm('Are you sure you want to delete this mission?')) return;
    this.api.deleteMission(id).subscribe({
      next: () => { this.notify.showSuccess('Mission deleted'); this.loadData(); },
      error: (err) => { const e = handleApiError(err); this.notify.showError(e.message); }
    });
  }

  // Timeline with D3
  drawTimeline(): void {
    if (!this.timelineContainer?.nativeElement) return;
    const missions = this.missions();
    const pads = this.pads();
    if (missions.length === 0 || pads.length === 0) return;

    const container = d3.select(this.timelineContainer.nativeElement);
    container.selectAll('*').remove();

    const margin = { top: 20, right: 20, bottom: 30, left: 100 };
    const width = this.timelineContainer.nativeElement.clientWidth - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const svg = container
      .append('svg')
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Support both nested pad object and flat padCode field
    const validMissions = missions.filter(m => m.windowStart && m.windowEnd && (m.pad?.code || (m as any).padCode));
    if (validMissions.length === 0) {
      console.log('No valid missions for timeline. Missions:', missions);
      return;
    }

    const timeExtent = d3.extent(
      validMissions.flatMap(m => [new Date(m.windowStart!), new Date(m.windowEnd!)])
    ) as [Date, Date];

    const xScale = d3.scaleTime().domain(timeExtent).range([0, width]);
    
    // Get unique pad codes from missions (support both nested and flat structure)
    const missionPadCodes = [...new Set(validMissions.map(m => m.pad?.code || (m as any).padCode))];
    const yScale = d3.scaleBand().domain(missionPadCodes).range([0, height]).padding(0.1);

    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale).tickFormat(d3.timeFormat('%m/%d') as any))
      .style('color', '#9CA3AF');

    svg.append('g').call(d3.axisLeft(yScale)).style('color', '#9CA3AF');

    const colors: Record<string, string> = {
      SCHEDULED: '#8B5CF6', PLANNED: '#3B82F6', READY: '#10B981',
      ACTIVE: '#06B6D4', SUCCESS: '#10B981', FAILED: '#EF4444', FAIL: '#EF4444'
    };

    // Helper to get pad code from mission (supports both nested and flat)
    const getPadCode = (m: any) => m.pad?.code || m.padCode;

    svg.selectAll('.mission')
      .data(validMissions)
      .enter()
      .append('rect')
      .attr('x', d => xScale(new Date(d.windowStart!)))
      .attr('y', d => yScale(getPadCode(d))!)
      .attr('width', d => Math.max(5, xScale(new Date(d.windowEnd!)) - xScale(new Date(d.windowStart!))))
      .attr('height', yScale.bandwidth())
      .attr('rx', 4)
      .attr('fill', d => colors[d.status || ''] || '#6B7280')
      .attr('opacity', 0.85)
      .style('cursor', 'pointer')
      .append('title')
      .text(d => `${d.code}\nPad: ${getPadCode(d)}\nStatus: ${d.status}\n${new Date(d.windowStart!).toLocaleString()} - ${new Date(d.windowEnd!).toLocaleString()}`);

    svg.selectAll('.mission-label')
      .data(validMissions)
      .enter()
      .append('text')
      .attr('x', d => xScale(new Date(d.windowStart!)) + 5)
      .attr('y', d => yScale(getPadCode(d))! + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('fill', 'white')
      .style('font-size', '10px')
      .style('pointer-events', 'none')
      .text(d => d.code || '');
  }

  // Resources CRUD
  createSite(): void {
    this.loading.set(true);
    this.api.createLaunchSite(this.newSite).subscribe({
      next: () => { this.notify.showSuccess('Launch site created'); this.showCreateSite.set(false); this.newSite = { status: 'ACTIVE' }; this.loadData(); },
      error: (err) => { const e = handleApiError(err); this.notify.showError(e.message, e.details); this.loading.set(false); }
    });
  }

  createPadFn(): void {
    this.loading.set(true);
    const rawCode = (this.newPad.code || '').trim().toUpperCase();
    const code = rawCode.startsWith('PAD-') ? rawCode : `PAD-${rawCode}`;
    const payload = { name: this.newPad.name, code, launchSiteId: this.newPad.siteId ? Number(this.newPad.siteId) : undefined, status: this.newPad.status || 'ACTIVE' };
    this.api.createPad(payload).subscribe({
      next: () => { this.notify.showSuccess('Pad created'); this.showCreatePad.set(false); this.newPad = { status: 'ACTIVE' }; this.loadData(); },
      error: (err) => { const e = handleApiError(err); this.notify.showError(e.message, e.details); this.loading.set(false); }
    });
  }

  createRocketFn(): void {
    if (!this.newRocket.maxPayloadSSO || !this.newRocket.maxPayloadLEO || !this.newRocket.fairingVolumeM3) {
      this.notify.showError('SSO, LEO and Fairing are required');
      return;
    }
    this.loading.set(true);
    const payload = {
      name: this.newRocket.name, code: this.newRocket.code,
      capacityKg: Number(this.newRocket.capacityKg) || 0,
      homeSiteId: this.newRocket.homeSiteId ? Number(this.newRocket.homeSiteId) : undefined,
      status: this.newRocket.status || 'READY',
      maxPayloadSSO: Number(this.newRocket.maxPayloadSSO),
      maxPayloadLEO: Number(this.newRocket.maxPayloadLEO),
      fairingVolumeM3: Number(this.newRocket.fairingVolumeM3)
    };
    this.api.createRocket(payload).subscribe({
      next: () => { this.notify.showSuccess('Rocket created'); this.showCreateRocket.set(false); this.newRocket = { status: 'READY', capacityKg: 0, maxPayloadSSO: 0, maxPayloadLEO: 0, fairingVolumeM3: 0 }; this.loadData(); },
      error: (err) => { const e = handleApiError(err); this.notify.showError(e.message, e.details); this.loading.set(false); }
    });
  }

  createSatelliteFn(): void {
    if (!this.newSatellite.name || !this.newSatellite.customer || !this.newSatellite.massKg) {
      this.notify.showError('Name, Customer, and Mass are required');
      return;
    }
    this.loading.set(true);
    const payload: Partial<Satellite> = {
      name: this.newSatellite.name,
      customer: this.newSatellite.customer,
      massKg: Number(this.newSatellite.massKg),
      orbitType: this.newSatellite.orbitType || 'LEO'
    };
    this.api.createSatellite(payload).subscribe({
      next: () => {
        this.notify.showSuccess('Satellite created successfully!');
        this.showCreateSatellite.set(false);
        this.newSatellite = { orbitType: 'LEO' };
        this.loadData();
      },
      error: (err) => {
        const e = handleApiError(err);
        this.notify.showError(e.message, e.details);
        this.loading.set(false);
      }
    });
  }

  deleteSatellite(id: number): void {
    if (!confirm('Are you sure you want to delete this satellite?')) return;
    this.api.deleteSatellite(id).subscribe({
      next: () => {
        this.notify.showSuccess('Satellite deleted');
        this.loadData();
      },
      error: (err) => {
        const e = handleApiError(err);
        this.notify.showError(e.message);
      }
    });
  }

  // AI Scheduler
  handleSuggest(): void {
    if (!this.scheduleRequest.startRange || !this.scheduleRequest.endRange) {
      this.notify.showError('Start and End ranges are required');
      return;
    }
    if (this.scheduleRequest.satelliteIds.length === 0) {
      this.notify.showError('Select at least one satellite');
      return;
    }
    this.loading.set(true);
    const payload: ScheduleRequest = {
      ...this.scheduleRequest,
      startRange: new Date(this.scheduleRequest.startRange).toISOString(),
      endRange: new Date(this.scheduleRequest.endRange).toISOString(),
      orbitType: this.scheduleRequest.orbitType.toUpperCase(),
      satelliteIds: this.scheduleRequest.satelliteIds.map(id => Number(id)),
      preferredPadId: this.scheduleRequest.preferredPadId ? Number(this.scheduleRequest.preferredPadId) : null,
      preferredRocketId: this.scheduleRequest.preferredRocketId ? Number(this.scheduleRequest.preferredRocketId) : null
    };
    this.api.suggestSchedule(payload).subscribe({
      next: (result) => { this.suggestion.set(result); this.loading.set(false); if (result.feasible) this.notify.showSuccess('AI suggestion generated!'); else this.notify.showWarning(result.message || 'No feasible window'); },
      error: (err) => { const e = handleApiError(err); this.notify.showError(e.message, e.details); this.suggestion.set(null); this.loading.set(false); }
    });
  }

  handleAutoBook(): void {
    const s = this.suggestion();
    if (!s?.feasible) return;
    this.loading.set(true);
    const payload: ScheduleRequest = {
      ...this.scheduleRequest,
      startRange: new Date(this.scheduleRequest.startRange).toISOString(),
      endRange: new Date(this.scheduleRequest.endRange).toISOString(),
      orbitType: this.scheduleRequest.orbitType.toUpperCase(),
      satelliteIds: this.scheduleRequest.satelliteIds.map(id => Number(id)),
      preferredPadId: s.padId || null,
      preferredRocketId: s.rocketId || null,
      maxAttempts: 1
    };
    this.api.autoBookSchedule(payload).subscribe({
      next: (result) => { this.notify.showSuccess(result.message || 'Mission auto-booked!'); this.loadData(); this.suggestion.set(null); this.loading.set(false); },
      error: (err) => { const e = handleApiError(err); this.notify.showError(e.message, e.details); this.loading.set(false); }
    });
  }

  // Search Mission by ID
  searchMissionById(): void {
    if (!this.searchMissionId) return;
    this.loading.set(true);
    this.api.getMissionById(this.searchMissionId).subscribe({
      next: (mission) => {
        this.searchedMission.set(mission);
        this.notify.showSuccess(`Mission ${mission.code} found!`);
        this.loading.set(false);
      },
      error: (err) => {
        const e = handleApiError(err);
        this.notify.showError(e.message);
        this.searchedMission.set(null);
        this.loading.set(false);
      }
    });
  }

  clearSearchedMission(): void {
    this.searchedMission.set(null);
    this.searchMissionId = null;
  }

  populateApiTesterFromMission(mission: Mission): void {
    this.activeTab.set('api');
    // Find the "Update Mission" endpoint index
    const updateIndex = this.apiEndpoints.findIndex(e => e.value === '/missions/{id}' && e.method === 'PUT');
    this.selectedEndpointIndex = updateIndex >= 0 ? updateIndex : 3;
    this.apiEndpoint = '/missions/{id}';
    this.apiMethod = 'PUT';
    this.apiResourceId = mission.id || null;
    // Generate future dates for the body
    const futureStart = new Date();
    futureStart.setDate(futureStart.getDate() + 7);
    const futureEnd = new Date(futureStart);
    futureEnd.setHours(futureEnd.getHours() + 2);
    
    this.apiBody = JSON.stringify({
      code: mission.code,
      windowStart: futureStart.toISOString().slice(0, 19),
      windowEnd: futureEnd.toISOString().slice(0, 19),
      status: mission.status || 'PLANNED',
      padId: mission.pad?.id || mission.padId || 1,
      rocketId: mission.rocket?.id || mission.rocketId || 1,
      totalPayloadMass: mission.totalPayloadMass || mission.payloadMass || 0,
      primaryOrbitType: mission.primaryOrbitType || mission.orbit || 'LEO'
    }, null, 2);
    this.notify.showSuccess('Mission data sent to API Tester!');
  }

  // Generate sample body based on endpoint type
  private generateSampleBody(bodyType: string): string {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    const futureEnd = new Date(futureDate);
    futureEnd.setHours(futureEnd.getHours() + 2);

    switch (bodyType) {
      case 'mission':
        return JSON.stringify({
          code: `MSN-${Date.now().toString(36).toUpperCase()}`,
          windowStart: futureDate.toISOString().slice(0, 19),
          windowEnd: futureEnd.toISOString().slice(0, 19),
          status: 'PLANNED',
          padId: this.pads().length > 0 ? this.pads()[0].id : 1,
          rocketId: this.rockets().length > 0 ? this.rockets()[0].id : 1,
          totalPayloadMass: 5000,
          primaryOrbitType: 'LEO'
        }, null, 2);
      case 'status':
        return JSON.stringify({ status: 'SCHEDULED' }, null, 2);
      case 'payloads':
        return JSON.stringify({ 
          satelliteIds: this.satellites().slice(0, 2).map(s => s.id) 
        }, null, 2);
      case 'rocket':
        return JSON.stringify({
          name: 'New Rocket',
          code: `RKT-${Date.now().toString(36).toUpperCase()}`,
          capacityKg: 25000,
          status: 'READY',
          maxPayloadSSO: 8000,
          maxPayloadLEO: 15000,
          fairingVolumeM3: 150,
          homeSiteId: this.sites().length > 0 ? this.sites()[0].id : null
        }, null, 2);
      case 'pad':
        return JSON.stringify({
          name: 'New Pad',
          code: `PAD-${Date.now().toString(36).toUpperCase()}`,
          status: 'ACTIVE',
          launchSiteId: this.sites().length > 0 ? this.sites()[0].id : 1
        }, null, 2);
      case 'satellite':
        return JSON.stringify({
          name: 'New Satellite',
          customer: 'Space Corp',
          massKg: 500,
          orbitType: 'LEO'
        }, null, 2);
      case 'launchSite':
        return JSON.stringify({
          name: 'New Launch Site',
          code: `SITE-${Date.now().toString(36).toUpperCase()}`,
          location: 'Tunis, Tunisia',
          timezone: 'Africa/Tunis',
          status: 'ACTIVE'
        }, null, 2);
      case 'schedule':
        const endRange = new Date(futureDate);
        endRange.setDate(endRange.getDate() + 30);
        return JSON.stringify({
          startRange: futureDate.toISOString().slice(0, 19),
          endRange: endRange.toISOString().slice(0, 19),
          orbitType: 'LEO',
          satelliteIds: this.satellites().slice(0, 2).map(s => s.id),
          preferredPadId: this.pads().length > 0 ? this.pads()[0].id : null,
          preferredRocketId: this.rockets().length > 0 ? this.rockets()[0].id : null,
          minBufferHours: 12,
          maxAttempts: 10
        }, null, 2);
      default:
        return '';
    }
  }

  // API Tester - endpoint change by index
  onEndpointIndexChange(index: number): void {
    console.log('onEndpointIndexChange called with index:', index);
    if (index < 0 || index >= this.apiEndpoints.length) {
      this.apiEndpoint = '';
      this.apiMethod = 'GET';
      this.apiBody = '';
      return;
    }
    
    const ep = this.apiEndpoints[index];
    console.log('Selected endpoint:', ep);
    this.apiEndpoint = ep.value;
    this.apiMethod = ep.method;
    
    if (ep.body) {
      console.log('Generating body for type:', ep.body);
      this.apiBody = this.generateSampleBody(ep.body);
      console.log('Generated body:', this.apiBody);
    } else {
      this.apiBody = '';
    }
  }

  sendApiRequest(): void {
    if (!this.apiEndpoint) return;
    
    // Replace {id} placeholder with actual ID
    let endpoint = this.apiEndpoint;
    if (endpoint.includes('{id}')) {
      if (!this.apiResourceId) {
        this.notify.showError('Please enter a Resource ID');
        return;
      }
      endpoint = endpoint.replace('{id}', String(this.apiResourceId));
    }
    
    this.loading.set(true);
    let body = null;
    if (this.apiMethod !== 'GET' && this.apiBody.trim()) {
      try {
        body = JSON.parse(this.apiBody);
      } catch {
        this.notify.showError('Invalid JSON in request body');
        this.loading.set(false);
        return;
      }
    }
    this.api.testEndpoint(this.apiMethod, endpoint, body).subscribe({
      next: (result) => { this.apiResponse.set(result); this.loading.set(false); },
      error: (err) => { this.apiResponse.set(err); this.loading.set(false); }
    });
  }

  copyResponse(): void {
    const resp = this.apiResponse();
    if (resp) {
      navigator.clipboard.writeText(JSON.stringify(resp.data, null, 2));
      this.notify.showSuccess('Copied to clipboard');
    }
  }

  // Analytics helpers
  getSuccessRate(): string {
    const total = this.missions().length;
    if (total === 0) return '0';
    return ((this.successCount() / total) * 100).toFixed(1);
  }

  getRocketReadyPercent(): number {
    const total = this.rockets().length;
    if (total === 0) return 0;
    return (this.rocketsReady() / total) * 100;
  }

  getPadActivePercent(): number {
    const total = this.pads().length;
    if (total === 0) return 0;
    return (this.padsActive() / total) * 100;
  }
}
