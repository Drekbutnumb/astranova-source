import {
  Component, OnInit, OnDestroy, AfterViewInit,
  ElementRef, ViewChild, Input, Output, EventEmitter,
  inject, signal, computed, NgZone, ChangeDetectionStrategy,
  HostListener
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import gsap from 'gsap';
import { LaunchSiteGlobeData, Satellite, OrbitType, ORBIT_CONFIGS } from '../../models';
import { MoonLandingSystem, MoonPhase, MOON_PHASE_TIMELINE } from './moon-landing.system';
import { PiPSystem, PiPWindow, PiPContext, AllPhases } from './pip.system';

// ╔══════════════════════════════════════════════════════════════════════════════════════╗
// ║  🚀 ULTIMATE CINEMATIC LAUNCH VISUALIZATION SYSTEM V2 🚀                             ║
// ║  ══════════════════════════════════════════════════════════════════════════════════  ║
// ║  Features:                                                                            ║
// ║  ✓ Photorealistic Earth with clean atmosphere                                        ║
// ║  ✓ ORBITING SATELLITES with orbital paths                                            ║
// ║  ✓ Clickable satellites & orbits with info popups                                    ║
// ║  ✓ Beautiful animated site markers with floating labels                              ║
// ║  ✓ 3D Launch infrastructure (towers, hangars, fuel tanks)                           ║
// ║  ✓ Highly detailed rocket with separable stages                                      ║
// ║  ✓ REALISTIC ORANGE/RED engine flames                                                ║
// ║  ✓ REAL stage separation with cold gas thruster effects                              ║
// ║  ✓ Tumbling fairing separation with physics                                          ║
// ║  ✓ Satellite deployment with solar panel animation                                   ║
// ║  ✓ Minimal ground smoke (space optimized)                                            ║
// ║  ✓ SECOND STAGE ENGINE RELIGHT                                                       ║
// ║  ✓ Epic explosion with shockwave effect                                              ║
// ║  ✓ Multiple cinematic camera angles - CLOSER zoom                                    ║
// ║  ✓ SpaceX-style HORIZONTAL telemetry HUD at BOTTOM                                   ║
// ║  ✓ Screen shake & chromatic aberration                                               ║
// ╚══════════════════════════════════════════════════════════════════════════════════════╝

type LaunchScenario = 'SUCCESS' | 'FAILURE' | 'SCRUB' | 'MOON';
type LaunchPhase = 'PRE_LAUNCH' | 'COUNTDOWN' | 'IGNITION' | 'LIFTOFF' | 'ASCENT' | 'MAX_Q' | 'MECO' | 'STAGE_SEP' | 'SES1' | 'FAIRING_SEP' | 'COAST' | 'SES2' | 'SECO' | 'DEPLOY' | 'SUCCESS' | 'FAILURE' | 'SCRUBBED' | 'TLI' | 'MOON_COAST' | 'LOI' | 'DEORBIT' | 'POWERED_DESCENT' | 'BELLY_FLOP' | 'TERMINAL' | 'HOVER' | 'TOUCHDOWN' | 'LANDED';
type CameraMode = 'LAUNCH_PAD' | 'TRACKING_WIDE' | 'TRACKING_CLOSE' | 'ONBOARD' | 'CHASE' | 'CINEMATIC';
type CinematicCameraMode = 'PAD_CAM' | 'CHASE_CAM' | 'TELEMETRY_CAM' | 'ORBITAL_CAM';

// Go/No-Go Subsystem Interface
interface SubsystemCheck {
  id: string;
  name: string;
  code: string;
  status: 'PENDING' | 'CHECKING' | 'GO' | 'NO_GO';
  checkedAt?: number;
}

// Phase Timeline with detailed timing
interface PhaseTimelineItem {
  id: LaunchPhase;
  label: string;
  triggerTime: number; // seconds relative to T-0 (negative = before, positive = after)
  status: 'pending' | 'active' | 'complete' | 'abort';
  description: string;
}

// Trajectory point for visualization
interface TrajectoryPoint {
  position: THREE.Vector3;
  time: number;
  altitude: number;
  velocity: number;
  planned: boolean;
}

interface SiteMarker {
  site: LaunchSiteGlobeData;
  group: THREE.Group;
  dot: THREE.Mesh;
  pulse: THREE.Mesh;
  outerPulse: THREE.Mesh;
  label: THREE.Sprite;
  infrastructure: THREE.Group;
  beam: THREE.Mesh;
}

interface OrbitVisualization {
  type: OrbitType;
  ring: THREE.Line;
  satellites: THREE.Group[];
  visible: boolean;
}

interface SatelliteVisualization {
  satellite: Satellite;
  mesh: THREE.Group;
  orbit: OrbitVisualization;
  angle: number;
  speed: number;
}

interface RocketParts {
  stage1: THREE.Group;
  stage2: THREE.Group;
  fairing: THREE.Group;
  fairingHalf1: THREE.Mesh;
  fairingHalf2: THREE.Mesh;
  noseHalf1: THREE.Mesh;
  noseHalf2: THREE.Mesh;
  satellite: THREE.Group;
  solarPanels: THREE.Group[];
  engines: THREE.Mesh[];
  stage2Engine: THREE.Group;
  stage2EngineGlow: THREE.PointLight;
  engineGlow: THREE.PointLight;
  landingLegs?: THREE.Group;  // For moon landing
  // LUNAR LANDER PARTS
  lunarLander?: THREE.Group;  // Complete lunar lander group
  landerLegs?: THREE.Group[];  // Individual leg groups for animation
  landerEngines?: THREE.Group;  // Engine section
  heatShield?: THREE.Group;  // Heat shield tiles
  solarArrays?: THREE.Group[];  // Deployable solar arrays
  rcsThrusters?: THREE.Mesh[];  // RCS thruster meshes
  rcsGlows?: THREE.PointLight[];  // RCS firing effects
  airlock?: THREE.Group;  // Crew airlock
  windows?: THREE.Mesh[];  // Crew windows
  elevator?: THREE.Group;  // Crew elevator
}

interface ParticleSystem {
  points: THREE.Points;
  velocities: Float32Array;
  lifetimes: Float32Array;
  active: boolean;
}

@Component({
  selector: 'app-extreme-globe',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="globe-wrapper" [class.immersive-active]="isImmersiveMode()">
      <div #globeCanvas class="globe-canvas"></div>

      <!-- Vignette Effect -->
      <div class="vignette" [class.intense]="isImmersiveMode() && missionTime() > 0"></div>

      <!-- Chromatic Aberration Overlay -->
      @if (chromaticAberration()) {
        <div class="chromatic-aberration"></div>
      }

      <!-- PiP Windows (Picture-in-Picture cameras) -->
      @if (isImmersiveMode() && pipWindows().length > 0) {
        <div class="pip-container" (mousemove)="onPipMouseMove($event)" (mouseup)="onPipGlobalMouseUp()">
          @for (pip of pipWindows(); track pip.id) {
            <div
              class="pip-window"
              [class.expanded]="pip.expanded"
              [class.fullscreen-peek]="pipFullscreenPeek() === pip.id"
              [class.dragging]="pipSystem?.isDragging()"
              [style.left.px]="getPipLayout(pip).x"
              [style.top.px]="getPipLayout(pip).y"
              [style.width.px]="getPipLayout(pip).width"
              [style.height.px]="getPipLayout(pip).height"
              [style.cursor]="pipSystem?.isDragging() ? 'grabbing' : 'grab'"
              (mousedown)="onPipMouseDown($event, pip.id)"
            >
              <div class="pip-header">
                <span class="pip-label">{{ pip.config.label }}</span>
                <button class="pip-close" (click)="onPipClose($event, pip.id)">×</button>
              </div>
              <canvas #pipCanvas [attr.data-pip-id]="pip.id" class="pip-canvas"></canvas>
              <div class="pip-border"></div>
            </div>
          }
        </div>
      }

      <!-- Loading -->
      @if (loading()) {
        <div class="loading-overlay">
          <div class="loading-content">
            <div class="loading-ring">
              <div class="ring-segment"></div>
              <div class="ring-segment"></div>
              <div class="ring-segment"></div>
            </div>
            <div class="loading-text">{{ loadingText() }}</div>
            <div class="loading-bar">
              <div class="loading-bar-fill" [style.width.%]="loadingProgress()"></div>
            </div>
          </div>
        </div>
      }

      <!-- Normal Mode Controls -->
      @if (!isImmersiveMode() && !loading()) {
        <div class="controls-panel glass-morphism">
          <button (click)="toggleAutoRotate()" class="ctrl-btn" [class.active]="autoRotate()">
            <span class="btn-icon">{{ autoRotate() ? '⏸' : '▶' }}</span>
            <span class="btn-text">AUTO</span>
          </button>
          <button (click)="resetView()" class="ctrl-btn">
            <span class="btn-icon">↺</span>
            <span class="btn-text">RESET</span>
          </button>
          <button (click)="toggleOrbits()" class="ctrl-btn" [class.active]="showOrbits()">
            <span class="btn-icon">🛰️</span>
          </button>
          <button (click)="toggleLabels()" class="ctrl-btn" [class.active]="showLabels()">
            <span class="btn-icon">🏷️</span>
          </button>
        </div>

        <!-- Stats -->
        <div class="stats-panel glass-morphism">
          <div class="stat-item">
            <div class="stat-dot pulse-green"></div>
            <span class="stat-value">{{ sites().length }}</span>
            <span class="stat-label">SITES</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <div class="stat-dot pulse-cyan"></div>
            <span class="stat-value">{{ satellites().length }}</span>
            <span class="stat-label">SATELLITES</span>
          </div>
        </div>

        <!-- Orbit Legend -->
        @if (showOrbits()) {
          <div class="orbit-legend glass-morphism" [class.minimized]="legendMinimized()">
            <div class="legend-header" (click)="toggleLegend()">
              <span class="legend-title">ORBITS</span>
              <span class="legend-toggle">{{ legendMinimized() ? '▶' : '▼' }}</span>
            </div>
            @if (!legendMinimized()) {
              <div class="legend-items">
                @for (orbit of orbitTypes; track orbit.type) {
                  <div class="legend-item"
                       (click)="focusOrbit(orbit.type); $event.stopPropagation()"
                       [class.active]="selectedOrbit() === orbit.type"
                       [class.dimmed]="selectedOrbit() && selectedOrbit() !== orbit.type">
                    <div class="legend-color" [style.background]="'#' + orbit.color.toString(16).padStart(6, '0')"></div>
                    <span class="legend-name">{{ orbit.type }}</span>
                  </div>
                }
              </div>
            }
          </div>
        }

        <!-- Selected Site Info Panel -->
        @if (selectedSite()) {
          <div class="site-info-panel glass-morphism">
            <button class="close-info-btn" (click)="clearSiteSelection()">✕</button>
            <div class="info-header">
              <span class="info-icon">🚀</span>
              <span class="info-title">{{ selectedSite()?.name }}</span>
            </div>
            <div class="info-grid">
              <div class="info-row">
                <span class="info-label">Code</span>
                <span class="info-value mono">{{ selectedSite()?.code }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Status</span>
                <span class="info-value">
                  <span class="status-dot" [class.operational]="selectedSite()?.status === 'OPERATIONAL'"></span>
                  {{ selectedSite()?.status }}
                </span>
              </div>
              <div class="info-row">
                <span class="info-label">Active Pads</span>
                <span class="info-value highlight">{{ selectedSite()?.activePads }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Coordinates</span>
                <span class="info-value mono small">{{ selectedSite()?.latitude?.toFixed(2) }}°, {{ selectedSite()?.longitude?.toFixed(2) }}°</span>
              </div>
            </div>
          </div>
        }

        <!-- Satellite/Orbit Info Panel -->
        @if (selectedSatelliteInfo()) {
          <div class="satellite-info-panel glass-morphism">
            <button class="close-info-btn" (click)="clearSatelliteSelection()">✕</button>
            <div class="info-header">
              <span class="info-icon">🛰️</span>
              <span class="info-title">{{ selectedSatelliteInfo()?.name }}</span>
            </div>
            <div class="info-grid">
              <div class="info-row">
                <span class="info-label">Customer</span>
                <span class="info-value">{{ selectedSatelliteInfo()?.customer || 'N/A' }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Mass</span>
                <span class="info-value">{{ selectedSatelliteInfo()?.massKg || 'N/A' }} kg</span>
              </div>
              <div class="info-row">
                <span class="info-label">Orbit</span>
                <span class="info-value orbit-badge" [style.background]="getOrbitColor(selectedSatelliteInfo()?.orbitType)">
                  {{ selectedSatelliteInfo()?.orbitType || 'LEO' }}
                </span>
              </div>
              <div class="info-row">
                <span class="info-label">Status</span>
                <span class="info-value">{{ selectedSatelliteInfo()?.status || 'ACTIVE' }}</span>
              </div>
            </div>
          </div>
        }

        @if (selectedOrbitInfo()) {
          <div class="orbit-info-panel glass-morphism">
            <button class="close-info-btn" (click)="clearOrbitSelection()">✕</button>
            <div class="info-header">
              <span class="info-icon">🌐</span>
              <span class="info-title">{{ selectedOrbitInfo()?.name }}</span>
            </div>
            <div class="info-grid">
              <div class="info-row">
                <span class="info-label">Altitude</span>
                <span class="info-value">{{ selectedOrbitInfo()?.altitudeKm?.toLocaleString() }} km</span>
              </div>
              <div class="info-row">
                <span class="info-label">Inclination</span>
                <span class="info-value">{{ selectedOrbitInfo()?.inclination }}°</span>
              </div>
              <div class="info-row">
                <span class="info-label">Period</span>
                <span class="info-value">{{ selectedOrbitInfo()?.period }} min</span>
              </div>
              <div class="info-row">
                <span class="info-label">Description</span>
                <span class="info-value desc">{{ selectedOrbitInfo()?.description }}</span>
              </div>
            </div>
          </div>
        }

        <!-- EPIC Launch Button -->
        @if (showLaunchButton()) {
          <div class="launch-button-wrapper">
            <div class="launch-btn-particles"></div>
            <button (click)="enterImmersiveLaunchMode()" class="mega-launch-btn">
              <div class="launch-btn-ring"></div>
              <div class="launch-btn-ring delay-1"></div>
              <div class="launch-btn-ring delay-2"></div>
              <div class="launch-btn-core">
                <div class="rocket-container">
                  <span class="rocket-icon">🚀</span>
                  <div class="rocket-flame"></div>
                </div>
                <div class="launch-btn-text">
                  <div class="launch-title">LAUNCH VIEW</div>
                  <div class="launch-countdown">T{{ formatCountdown(currentMission()?.secondsRemaining || 0) }}</div>
                </div>
              </div>
            </button>
          </div>
        }
      }
    </div>

    <!-- ══════════════════════════════════════════════════════════════════════════════
         FULLSCREEN IMMERSIVE LAUNCH MODE - THE MAIN EVENT
         ══════════════════════════════════════════════════════════════════════════════ -->
    @if (isImmersiveMode()) {
      <div class="immersive-overlay">

        <!-- Cinematic Letterbox -->
        <div class="cinema-bar top"></div>
        <div class="cinema-bar bottom"></div>

        <!-- Lens Flare (during engine burn) - CENTERED ON ROCKET -->
        @if (showLensFlare()) {
          <div class="lens-flare" [style.left.px]="lensFlarePosition().x" [style.top.px]="lensFlarePosition().y">
            <div class="flare-core"></div>
            <div class="flare-ring"></div>
            <div class="flare-streak"></div>
          </div>
        }

        <!-- Top Control Bar -->
        <div class="top-bar">
          <button (click)="exitImmersiveLaunchMode()" class="exit-btn glass-morphism">
            <span>✕</span> EXIT
          </button>

          <div class="camera-selector glass-morphism">
            @for (cam of cameraAngles; track cam.id) {
              <button class="cam-btn" [class.active]="currentCamera() === cam.id" (click)="switchCamera(cam.id)">
                {{ cam.label }}
              </button>
            }
          </div>

          <div class="scenario-controls glass-morphism">
            <button class="scenario-btn success" [class.active]="selectedScenario() === 'SUCCESS'" (click)="setScenario('SUCCESS')">
              <span class="scenario-icon">✓</span> SUCCESS
            </button>
            <button class="scenario-btn failure" [class.active]="selectedScenario() === 'FAILURE'" (click)="setScenario('FAILURE')">
              <span class="scenario-icon">✕</span> FAILURE
            </button>
            <button class="scenario-btn scrub" [class.active]="selectedScenario() === 'SCRUB'" (click)="setScenario('SCRUB')">
              <span class="scenario-icon">🚫</span> SCRUB
            </button>
            <button class="scenario-btn moon" [class.active]="selectedScenario() === 'MOON'" (click)="setScenario('MOON')">
              <span class="scenario-icon">🌙</span> MOON
            </button>
            <button class="reset-btn" (click)="resetLaunch()">
              <span>↺</span> RESET
            </button>
          </div>
        </div>

        <!-- Cinematic Camera Panel - Bottom Left -->
        <div class="cinematic-cameras glass-morphism">
          <span class="cinema-label">🎬 CINEMA</span>
          <button class="cinema-cam-btn" [class.active]="cinematicCamera() === 'PAD_CAM'" (click)="setCinematicCamera('PAD_CAM')">
            <span class="cam-icon">📍</span> PAD
          </button>
          <button class="cinema-cam-btn" [class.active]="cinematicCamera() === 'CHASE_CAM'" (click)="setCinematicCamera('CHASE_CAM')">
            <span class="cam-icon">🚀</span> CHASE
          </button>
          <button class="cinema-cam-btn" [class.active]="cinematicCamera() === 'TELEMETRY_CAM'" (click)="setCinematicCamera('TELEMETRY_CAM')">
            <span class="cam-icon">📊</span> TELEM
          </button>
          <button class="cinema-cam-btn" [class.active]="cinematicCamera() === 'ORBITAL_CAM'" (click)="setCinematicCamera('ORBITAL_CAM')">
            <span class="cam-icon">🌍</span> ORBITAL
          </button>
        </div>

        <!-- Mission Badge (Top Left) -->
        <div class="mission-badge glass-morphism" [class.minimized]="countdownMinimized()">
          <div class="badge-header">
            <div class="live-indicator">
              <span class="live-dot"></span>
              LIVE
            </div>
            <div class="mission-time">MET: {{ formatMET() }}</div>
          </div>
          <div class="badge-content">
            <div class="mission-name">{{ currentMission()?.missionCode || 'MISSION' }}</div>
            <div class="mission-details">
              <span class="detail-item">
                <span class="detail-icon">🚀</span>
                {{ currentMission()?.rocketName || 'Falcon 9' }}
              </span>
              <span class="detail-divider">•</span>
              <span class="detail-item">
                <span class="detail-icon">🎯</span>
                {{ currentMission()?.padCode || 'LC-39A' }}
              </span>
            </div>
          </div>
        </div>

        <!-- GIANT Dynamic Countdown -->
        <div class="countdown-wrapper" [class.minimized]="countdownMinimized()" [class.hidden]="hideCountdown()">
          <div class="countdown-phase-label">{{ getPhaseDisplayText() }}</div>
          <div class="countdown-display" [class]="getCountdownColorClass()">
            <span class="countdown-prefix">T</span>
            <span class="countdown-sign">{{ currentMission()?.secondsRemaining >= 0 ? '-' : '+' }}</span>
            <span class="countdown-digits">{{ formatCountdownDigits() }}</span>
          </div>
          @if (launchPhase() === 'LIFTOFF') {
            <div class="liftoff-explosion">
              <span class="explosion-text">🔥 LIFTOFF! 🔥</span>
            </div>
          }
        </div>

        <!-- Camera View Badge + Tracking Mode Toggle -->
        <div class="camera-controls-top">
          <div class="camera-badge glass-morphism">
            <div class="rec-indicator">
              <span class="rec-dot"></span>
              REC
            </div>
            <div class="camera-name">{{ getCameraDisplayName() }}</div>
          </div>

          <!-- Camera Tracking Mode Toggle -->
          <div class="tracking-mode-toggle glass-morphism" (click)="toggleCameraMode()">
            <span class="toggle-label">{{ cameraTrackingMode() }}</span>
            <span class="toggle-icon">{{ cameraTrackingMode() === 'AUTO' ? '🎬' : '🎮' }}</span>
          </div>
        </div>

        <!-- ═══════════════════════════════════════════════════════════════════════
             EVENT ANNOUNCEMENT OVERLAY - ABOVE HUD
             ═══════════════════════════════════════════════════════════════════════ -->
        @if (eventAnnouncement()) {
          <div class="event-announcement">
            <div class="event-announcement-text">{{ eventAnnouncement() }}</div>
            <div class="event-announcement-glow"></div>
          </div>
        }

        <!-- ANOMALY WARNING -->
        @if (anomalyWarning()) {
          <div class="anomaly-warning-overlay">
            <div class="anomaly-warning-content">
              <div class="warning-stripes"></div>
              <div class="warning-icon">⚠</div>
              <div class="warning-text">ANOMALY DETECTED</div>
              <div class="warning-subtext">VEHICLE EXPERIENCING OFF-NOMINAL CONDITIONS</div>
              <div class="warning-data">
                <span class="data-item blink">GUIDANCE: UNSTABLE</span>
                <span class="data-item blink delay1">TELEMETRY: DEGRADED</span>
                <span class="data-item blink delay2">THRUST: FLUCTUATING</span>
              </div>
            </div>
          </div>
        }

        <!-- ═══════════════════════════════════════════════════════════════════════
             HORIZONTAL HUD - BOTTOM CENTER (ENHANCED)
             ═══════════════════════════════════════════════════════════════════════ -->
        <div class="hud-container-horizontal" [class.anomaly]="anomalyMode()">
          <!-- Throttle Bar - HORIZONTAL -->
          <div class="hud-panel-h throttle-panel-h glass-morphism" [class.anomaly]="anomalyMode()">
            <div class="panel-title-h">THROTTLE</div>
            <div class="throttle-bar-h" [class.anomaly]="anomalyMode()">
              <div class="throttle-fill-h" [class.anomaly]="anomalyMode()" [style.width.%]="telemetry().throttle"></div>
              <span class="throttle-value-h">{{ telemetry().throttle }}%</span>
            </div>
          </div>

          <!-- Altitude Bar - HORIZONTAL -->
          <div class="hud-panel-h altitude-panel-h glass-morphism" [class.anomaly]="anomalyMode()">
            <div class="panel-title-h">ALTITUDE</div>
            <div class="telem-bar-h" [class.anomaly]="anomalyMode()">
              <div class="bar-fill-h altitude" [class.anomaly]="anomalyMode()" [style.width.%]="Math.min(100, telemetry().altitude / 4)"></div>
              <span class="bar-value-h" [class.anomaly]="anomalyMode()">{{ telemetry().altitude.toFixed(1) }} km</span>
            </div>
          </div>

          <!-- Speed Bar - HORIZONTAL -->
          <div class="hud-panel-h speed-panel-h glass-morphism" [class.anomaly]="anomalyMode()">
            <div class="panel-title-h">SPEED</div>
            <div class="telem-bar-h" [class.anomaly]="anomalyMode()">
              <div class="bar-fill-h speed" [class.anomaly]="anomalyMode()" [style.width.%]="Math.min(100, telemetry().velocity / 80)"></div>
              <span class="bar-value-h" [class.anomaly]="anomalyMode()">{{ telemetry().velocity.toFixed(0) }} m/s</span>
            </div>
          </div>

          <!-- G-Force Bar - HORIZONTAL -->
          <div class="hud-panel-h gforce-panel-h glass-morphism" [class.anomaly]="anomalyMode()">
            <div class="panel-title-h">G-FORCE</div>
            <div class="telem-bar-h" [class.anomaly]="anomalyMode()">
              <div class="bar-fill-h gforce" [class.anomaly]="anomalyMode()" [style.width.%]="Math.min(100, telemetry().gForce * 20)"></div>
              <span class="bar-value-h" [class.anomaly]="anomalyMode()">{{ telemetry().gForce.toFixed(2) }} G</span>
            </div>
          </div>

          <!-- Engine Grid -->
          <div class="hud-panel-h engines-panel-h glass-morphism" [class.anomaly]="anomalyMode()">
            <div class="panel-title-h" [class.anomaly-text]="anomalyMode()">ENGINES {{ getActiveEngineCount() }}/{{ telemetry().stage === 1 ? 9 : 1 }}</div>
            <div class="engine-grid-h">
              @if (telemetry().stage === 1) {
                @for (engine of engineStatus(); track $index; let i = $index) {
                  <div class="engine-dot-h" [class.active]="engine" [class.center]="i === 4" [class.anomaly]="anomalyMode()"></div>
                }
              } @else {
                <div class="engine-dot-h single" [class.active]="stage2EngineActive()" [class.anomaly]="anomalyMode()"></div>
              }
            </div>
          </div>

          <!-- Stage Indicator -->
          <div class="hud-panel-h stage-panel-h glass-morphism" [class.anomaly]="anomalyMode()">
            <div class="panel-title-h">STAGE</div>
            <div class="stage-indicator-h">
              <div class="stage-block" [class.active]="telemetry().stage === 1" [class.separated]="telemetry().stage > 1">S1</div>
              <div class="stage-block" [class.active]="telemetry().stage === 2">S2</div>
              <div class="stage-block fairing-block" [class.separated]="fairingSeparated()">FR</div>
              <div class="stage-block payload-block" [class.deployed]="payloadDeployed()">PL</div>
            </div>
          </div>
        </div>

        <!-- Enhanced Mission Info Card -->
        <div class="mission-info-card glass-morphism">
          <div class="mic-header">
            <div class="mic-live-badge">
              <span class="live-pulse"></span>
              MISSION LIVE
            </div>
          </div>
          <div class="mic-name">{{ currentMission()?.missionCode || 'STARLINK' }}</div>
          <div class="mic-details">
            <div class="mic-row">
              <span class="mic-label">VEHICLE</span>
              <span class="mic-value">{{ currentMission()?.rocketName || 'Falcon 9 Block 5' }}</span>
            </div>
            <div class="mic-row">
              <span class="mic-label">PAD</span>
              <span class="mic-value">{{ currentMission()?.padCode || 'LC-39A' }}</span>
            </div>
            <div class="mic-row">
              <span class="mic-label">ORBIT</span>
              <span class="mic-value">{{ missionDetails().targetOrbit || 'LEO 550km' }}</span>
            </div>
            <div class="mic-row">
              <span class="mic-label">PAYLOAD</span>
              <span class="mic-value">{{ missionDetails().payloadMass || 15600 }} kg</span>
            </div>
          </div>
          <div class="mic-stats">
            <div class="mic-stat">
              <span class="stat-num">{{ telemetry().altitude.toFixed(1) }}</span>
              <span class="stat-unit">km ALT</span>
            </div>
            <div class="mic-stat">
              <span class="stat-num">{{ telemetry().velocity.toFixed(0) }}</span>
              <span class="stat-unit">m/s VEL</span>
            </div>
            <div class="mic-stat">
              <span class="stat-num">{{ telemetry().downrange.toFixed(1) }}</span>
              <span class="stat-unit">km DWN</span>
            </div>
          </div>
          <div class="mic-trajectory">
            <div class="traj-label">TRAJECTORY STATUS</div>
            <div class="traj-bar">
              <div class="traj-planned"></div>
              <div class="traj-actual" [style.width.%]="100 - trajectoryDeviation()"></div>
            </div>
            <div class="traj-info">
              <span [class.nominal]="trajectoryDeviation() < 5" [class.warning]="trajectoryDeviation() >= 5">{{ trajectoryDeviation() < 5 ? 'NOMINAL' : 'DEVIATION ' + trajectoryDeviation().toFixed(1) + '%' }}</span>
            </div>
          </div>
        </div>

        <!-- Go/No-Go Poll Overlay - ENHANCED -->
        @if (showGoNoGoPoll()) {
          <div class="gonogo-overlay">
            <div class="gonogo-panel glass-morphism">
              <div class="gonogo-header">
                <div class="gonogo-header-left">
                  <span class="gonogo-icon">🎯</span>
                  <div class="gonogo-title-group">
                    <span class="gonogo-title">GO/NO-GO POLL</span>
                    <span class="gonogo-subtitle">LAUNCH READINESS VERIFICATION</span>
                  </div>
                </div>
                <div class="gonogo-header-right">
                  <span class="gonogo-time">T{{ formatCountdown(currentMission()?.secondsRemaining || 0) }}</span>
                  <button class="gonogo-close" (click)="closeGoNoGoPoll()" title="Close">
                    <span>✕</span>
                  </button>
                </div>
              </div>
              <div class="gonogo-progress">
                <div class="gonogo-progress-bar" [style.width.%]="goNoGoProgress()"></div>
                <span class="gonogo-progress-text">{{ goNoGoPolledCount() }}/{{ subsystemChecks().length }} POLLED</span>
              </div>
              <div class="gonogo-grid">
                @for (sys of subsystemChecks(); track sys.id) {
                  <div class="gonogo-item"
                       [class.go]="sys.status === 'GO'"
                       [class.nogo]="sys.status === 'NO_GO'"
                       [class.checking]="sys.status === 'CHECKING'"
                       [class.pending]="sys.status === 'PENDING'">
                    <div class="sys-indicator">
                      @if (sys.status === 'PENDING') {
                        <span class="indicator-pending">○</span>
                      } @else if (sys.status === 'CHECKING') {
                        <span class="indicator-checking">◐</span>
                      } @else if (sys.status === 'GO') {
                        <span class="indicator-go">●</span>
                      } @else {
                        <span class="indicator-nogo">✕</span>
                      }
                    </div>
                    <div class="sys-info">
                      <div class="sys-code">{{ sys.code }}</div>
                      <div class="sys-name">{{ sys.name }}</div>
                    </div>
                    <div class="sys-status">
                      @if (sys.status === 'PENDING') {
                        <span class="status-text pending">STAND BY</span>
                      } @else if (sys.status === 'CHECKING') {
                        <span class="status-text checking">POLLING...</span>
                      } @else if (sys.status === 'GO') {
                        <span class="status-text go">GO</span>
                      } @else {
                        <span class="status-text nogo">NO-GO</span>
                      }
                    </div>
                  </div>
                }
              </div>
              @if (goNoGoComplete()) {
                <div class="gonogo-result" [class.all-go]="isAllSystemsGo()">
                  @if (isAllSystemsGo()) {
                    <div class="result-icon-success">✓</div>
                    <div class="result-text-group">
                      <span class="result-title">ALL SYSTEMS GO</span>
                      <span class="result-subtitle">LAUNCH AUTHORIZED</span>
                    </div>
                  } @else {
                    <div class="result-icon-fail">⚠</div>
                    <div class="result-text-group">
                      <span class="result-title abort">LAUNCH HOLD</span>
                      <span class="result-subtitle">NO-GO RECEIVED - STANDING DOWN</span>
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        }

        <!-- Phase Stack Timeline (Above main timeline) -->
        <div class="phase-stack glass-morphism">
          <div class="phase-stack-title">PHASE TIMELINE</div>
          <div class="phase-stack-track">
            @for (phase of phaseTimeline(); track phase.id) {
              <div class="phase-item"
                   [class.completed]="phase.status === 'complete'"
                   [class.active]="phase.status === 'active'"
                   [class.pending]="phase.status === 'pending'">
                <div class="phase-time">T{{ phase.triggerTime >= 0 ? '+' : '' }}{{ phase.triggerTime }}s</div>
                <div class="phase-dot-wrapper">
                  <div class="phase-connector-line"></div>
                  <div class="phase-dot">
                    @if (phase.status === 'complete') {
                      <span>✓</span>
                    } @else if (phase.status === 'active') {
                      <span class="active-pulse"></span>
                    }
                  </div>
                </div>
                <div class="phase-info">
                  <span class="phase-label">{{ phase.label }}</span>
                  <span class="phase-desc">{{ phase.description }}</span>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Mission Timeline - Right Side -->
        <div class="timeline-panel-side glass-morphism">
          <div class="timeline-title">TIMELINE</div>
          <div class="timeline-track">
            @for (phase of currentMissionPhases; track phase.id) {
              <div class="timeline-event"
                   [class.completed]="isPhaseCompleted(phase.id)"
                   [class.active]="launchPhase() === phase.id"
                   [class.failed]="phase.id === 'FAILURE' && launchPhase() === 'FAILURE'">
                <div class="event-dot">
                  @if (isPhaseCompleted(phase.id)) {
                    <span class="check">✓</span>
                  }
                </div>
                <div class="event-info">
                  <span class="event-name">{{ phase.label }}</span>
                  <span class="event-time">{{ phase.time }}</span>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- MAX-Q Warning Banner -->
        @if (telemetry().maxQ) {
          <div class="maxq-banner">
            <div class="maxq-content">
              <span class="maxq-icon">⚠</span>
              <span class="maxq-text">MAX-Q</span>
              <span class="maxq-subtitle">MAXIMUM AERODYNAMIC PRESSURE</span>
            </div>
            <div class="maxq-pulse"></div>
          </div>
        }

        <!-- Success Overlay -->
        @if (launchPhase() === 'SUCCESS') {
          <div class="result-overlay success">
            <div class="result-content">
              <div class="result-icon-wrapper">
                <div class="result-icon success-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
                <div class="result-ring"></div>
                <div class="result-ring delay"></div>
              </div>
              <div class="result-title">MISSION SUCCESS</div>
              <div class="result-subtitle">Payload Successfully Deployed to Orbit</div>
              <div class="result-stats">
                <div class="stat">
                  <span class="stat-value">{{ telemetry().altitude.toFixed(0) }}</span>
                  <span class="stat-label">km Altitude</span>
                </div>
                <div class="stat">
                  <span class="stat-value">{{ telemetry().velocity.toFixed(0) }}</span>
                  <span class="stat-label">m/s Velocity</span>
                </div>
              </div>
            </div>
          </div>
        }

        <!-- Moon Landing Success Overlay -->
        @if (launchPhase() === 'LANDED') {
          <div class="result-overlay success">
            <div class="result-content">
              <div class="result-icon-wrapper">
                <div class="result-icon success-icon">
                  🌙
                </div>
                <div class="result-ring"></div>
                <div class="result-ring delay"></div>
              </div>
              <div class="result-title">THE EAGLE HAS LANDED</div>
              <div class="result-subtitle">First crewed landing on the Moon! 🚀</div>
              <div class="result-stats">
                <div class="stat">
                  <span class="stat-value">0</span>
                  <span class="stat-label">m Altitude</span>
                </div>
                <div class="stat">
                  <span class="stat-value">0</span>
                  <span class="stat-label">m/s Velocity</span>
                </div>
              </div>
            </div>
          </div>
        }

        <!-- Failure Overlay -->
        @if (launchPhase() === 'FAILURE') {
          <div class="result-overlay failure">
            <div class="result-content">
              <div class="result-icon-wrapper">
                <div class="result-icon failure-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </div>
                <div class="result-ring failure"></div>
                <div class="result-ring failure delay"></div>
              </div>
              <div class="result-title failure">MISSION FAILURE</div>
              <div class="result-subtitle">Vehicle Anomaly Detected at T+{{ missionTime().toFixed(0) }}s</div>
              <div class="failure-details">
                <span class="detail">Altitude: {{ telemetry().altitude.toFixed(1) }} km</span>
                <span class="detail">Velocity: {{ telemetry().velocity.toFixed(0) }} m/s</span>
              </div>
            </div>
            <div class="failure-static"></div>
          </div>
        }

        <!-- Scrubbed Overlay -->
        @if (launchPhase() === 'SCRUBBED') {
          <div class="result-overlay scrubbed">
            <div class="result-content">
              <div class="result-icon-wrapper">
                <div class="result-icon scrubbed-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
                  </svg>
                </div>
                <div class="result-ring scrubbed"></div>
                <div class="result-ring scrubbed delay"></div>
              </div>
              <div class="result-title scrubbed">LAUNCH SCRUBBED</div>
              <div class="result-subtitle">{{ noGoSystem() }} reported NO-GO</div>
              <div class="scrub-details">
                <span class="detail">Countdown Halted at T{{ formatCountdown(currentMission()?.secondsRemaining || 0) }}</span>
                <span class="detail">Mission will be rescheduled</span>
              </div>
            </div>
          </div>
        }
      </div>
    }
  `,
  styles: [`
    /* ═══════════════════════════════════════════════════════════════════════════════════
       🎨 DESIGN SYSTEM & VARIABLES
       ═══════════════════════════════════════════════════════════════════════════════════ */
    :host {
      --color-primary: #06b6d4;
      --color-primary-glow: rgba(6, 182, 212, 0.5);
      --color-success: #10b981;
      --color-success-glow: rgba(16, 185, 129, 0.5);
      --color-warning: #f97316;
      --color-warning-glow: rgba(249, 115, 22, 0.5);
      --color-danger: #ef4444;
      --color-danger-glow: rgba(239, 68, 68, 0.5);
      --color-purple: #8b5cf6;
      --color-purple-glow: rgba(139, 92, 246, 0.5);
      --color-secondary: #22d3ee;

      --glass-bg: rgba(0, 0, 0, 0.75);
      --glass-border: rgba(255, 255, 255, 0.1);
      --glass-blur: 20px;

      --font-mono: 'JetBrains Mono', 'Fira Code', 'SF Mono', monospace;

      display: block;
      width: 100%;
      height: 100%;
    }

    .glass-morphism {
      background: var(--glass-bg);
      backdrop-filter: blur(var(--glass-blur));
      -webkit-backdrop-filter: blur(var(--glass-blur));
      border: 1px solid var(--glass-border);
      border-radius: 12px;
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       🌍 GLOBE WRAPPER
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .globe-wrapper {
      position: relative;
      width: 100%;
      height: 100%;
      background: radial-gradient(ellipse at 30% 20%, #0a1628 0%, #000000 100%);
      overflow: hidden;
    }

    .globe-wrapper.immersive-active {
      position: fixed !important;
      inset: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      z-index: 99999 !important;
    }

    .globe-canvas {
      position: absolute;
      inset: 0;
      cursor: grab;
    }
    .globe-canvas:active { cursor: grabbing; }

    /* Vignette - LIGHTER */
    .vignette {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.3) 100%);
      transition: opacity 0.5s ease;
    }
    .vignette.intense {
      background: radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.4) 100%);
    }

    /* Chromatic Aberration */
    .chromatic-aberration {
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: linear-gradient(90deg, rgba(255,0,0,0.03) 0%, transparent 50%, rgba(0,255,255,0.03) 100%);
      animation: chromatic-shift 0.1s infinite;
      mix-blend-mode: screen;
    }
    @keyframes chromatic-shift {
      0%, 100% { transform: translateX(0); }
      50% { transform: translateX(2px); }
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       ⏳ LOADING SCREEN
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .loading-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #0a0a1a 0%, #000510 100%);
      z-index: 1000;
    }

    .loading-content { text-align: center; }

    .loading-ring {
      position: relative;
      width: 120px;
      height: 120px;
      margin: 0 auto 30px;
    }

    .ring-segment {
      position: absolute;
      inset: 0;
      border: 3px solid transparent;
      border-top-color: var(--color-primary);
      border-radius: 50%;
      animation: ring-spin 1.5s cubic-bezier(0.68, -0.55, 0.265, 1.55) infinite;
    }
    .ring-segment:nth-child(2) {
      inset: 10px;
      border-top-color: var(--color-purple);
      animation-delay: 0.2s;
      animation-direction: reverse;
    }
    .ring-segment:nth-child(3) {
      inset: 20px;
      border-top-color: var(--color-success);
      animation-delay: 0.4s;
    }
    @keyframes ring-spin { to { transform: rotate(360deg); } }

    .loading-text {
      font-family: var(--font-mono);
      font-size: 14px;
      color: var(--color-primary);
      letter-spacing: 0.2em;
      margin-bottom: 20px;
    }

    .loading-bar {
      width: 200px;
      height: 4px;
      background: rgba(255,255,255,0.1);
      border-radius: 2px;
      overflow: hidden;
      margin: 0 auto;
    }

    .loading-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--color-primary), var(--color-purple));
      border-radius: 2px;
      transition: width 0.3s ease;
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       🎛️ CONTROLS & STATS
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .controls-panel {
      position: absolute;
      top: 20px;
      right: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 12px;
      z-index: 100;
    }

    .ctrl-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: transparent;
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 8px;
      color: #9ca3af;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .ctrl-btn:hover {
      background: rgba(6, 182, 212, 0.1);
      border-color: var(--color-primary);
      color: var(--color-primary);
      transform: translateX(-4px);
    }
    .ctrl-btn.active {
      background: rgba(6, 182, 212, 0.2);
      border-color: var(--color-primary);
      color: var(--color-primary);
      box-shadow: 0 0 20px var(--color-primary-glow);
    }
    .btn-icon { font-size: 14px; }
    .btn-text { letter-spacing: 0.1em; }

    .stats-panel {
      position: absolute;
      bottom: 20px;
      right: 20px;
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 16px 24px;
      z-index: 100;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .stat-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }
    .pulse-green {
      background: var(--color-success);
      box-shadow: 0 0 10px var(--color-success-glow);
      animation: pulse-glow 2s ease-in-out infinite;
    }
    .pulse-cyan {
      background: var(--color-primary);
      box-shadow: 0 0 10px var(--color-primary-glow);
      animation: pulse-glow 2s ease-in-out infinite 0.5s;
    }
    @keyframes pulse-glow {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.6; transform: scale(0.8); }
    }
    .stat-value {
      font-family: var(--font-mono);
      font-size: 20px;
      font-weight: 700;
      color: white;
    }
    .stat-label {
      font-size: 9px;
      font-weight: 600;
      color: #6b7280;
      letter-spacing: 0.15em;
    }
    .stat-divider {
      width: 1px;
      height: 40px;
      background: rgba(255,255,255,0.1);
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       🛰️ SATELLITE & ORBIT INFO PANELS
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .satellite-info-panel, .orbit-info-panel {
      position: absolute;
      top: 20px;
      left: 20px;
      padding: 16px;
      min-width: 250px;
      z-index: 100;
    }

    .close-info-btn {
      position: absolute;
      top: 8px;
      right: 8px;
      width: 24px;
      height: 24px;
      border: none;
      background: rgba(255,255,255,0.1);
      border-radius: 50%;
      color: #9ca3af;
      cursor: pointer;
      transition: all 0.2s;
    }
    .close-info-btn:hover {
      background: rgba(239, 68, 68, 0.3);
      color: white;
    }

    .info-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .info-icon { font-size: 24px; }
    .info-title {
      font-size: 16px;
      font-weight: 700;
      color: var(--color-primary);
    }

    .info-grid {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .info-label {
      font-size: 11px;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }
    .info-value {
      font-size: 13px;
      font-weight: 600;
      color: white;
    }
    .info-value.desc {
      font-size: 11px;
      color: #9ca3af;
      text-align: right;
      max-width: 150px;
    }
    .orbit-badge {
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 700;
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       🌐 ORBIT LEGEND - COMPACT
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .orbit-legend {
      position: absolute;
      bottom: 20px;
      left: 20px;
      padding: 8px;
      min-width: auto;
      z-index: 100;
      transition: all 0.3s ease;
    }
    .orbit-legend.minimized {
      padding: 6px 10px;
    }
    .legend-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      cursor: pointer;
      gap: 8px;
    }
    .legend-title {
      font-size: 9px;
      font-weight: 600;
      color: #6b7280;
      letter-spacing: 0.15em;
      text-transform: uppercase;
    }
    .legend-toggle {
      font-size: 8px;
      color: #6b7280;
      transition: transform 0.2s;
    }
    .legend-items {
      display: flex;
      flex-direction: column;
      gap: 2px;
      margin-top: 6px;
    }
    .legend-item {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 4px 6px;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .legend-item:hover {
      background: rgba(255, 255, 255, 0.05);
    }
    .legend-item.active {
      background: rgba(6, 182, 212, 0.15);
      border: 1px solid rgba(6, 182, 212, 0.3);
    }
    .legend-item.dimmed {
      opacity: 0.4;
    }
    .legend-color {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .legend-name {
      font-size: 10px;
      font-weight: 500;
      color: #e5e7eb;
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       📍 SITE INFO PANEL
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .site-info-panel {
      position: absolute;
      top: 20px;
      left: 20px;
      padding: 16px;
      min-width: 280px;
      z-index: 100;
      animation: slideIn 0.3s ease-out;
    }
    @keyframes slideIn {
      from { opacity: 0; transform: translateX(-20px); }
      to { opacity: 1; transform: translateX(0); }
    }
    .site-info-panel .info-value.mono {
      font-family: var(--font-mono);
    }
    .site-info-panel .info-value.small {
      font-size: 11px;
    }
    .site-info-panel .info-value.highlight {
      color: var(--color-secondary);
      font-size: 16px;
    }
    .status-dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #f59e0b;
      margin-right: 6px;
    }
    .status-dot.operational {
      background: #10b981;
      box-shadow: 0 0 8px rgba(16, 185, 129, 0.5);
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       🚀 MEGA LAUNCH BUTTON
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .launch-button-wrapper {
      position: absolute;
      bottom: 100px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 100;
    }

    .mega-launch-btn {
      position: relative;
      padding: 0;
      background: none;
      border: none;
      cursor: pointer;
      animation: float 3s ease-in-out infinite;
    }
    @keyframes float {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-12px); }
    }

    .launch-btn-ring {
      position: absolute;
      inset: -20px;
      border: 2px solid var(--color-warning);
      border-radius: 50%;
      opacity: 0;
      animation: ring-expand 2s ease-out infinite;
    }
    .launch-btn-ring.delay-1 { animation-delay: 0.4s; }
    .launch-btn-ring.delay-2 { animation-delay: 0.8s; }
    @keyframes ring-expand {
      0% { transform: scale(0.8); opacity: 0.8; }
      100% { transform: scale(1.5); opacity: 0; }
    }

    .launch-btn-core {
      position: relative;
      display: flex;
      align-items: center;
      gap: 20px;
      padding: 24px 40px;
      background: linear-gradient(135deg, rgba(0,0,0,0.95), rgba(249, 115, 22, 0.2));
      border: 2px solid var(--color-warning);
      border-radius: 60px;
      transition: all 0.3s ease;
    }
    .mega-launch-btn:hover .launch-btn-core {
      transform: scale(1.05);
      box-shadow: 0 0 60px var(--color-warning-glow);
      border-color: #fbbf24;
    }

    .rocket-container { position: relative; }
    .rocket-icon {
      font-size: 36px;
      display: block;
      animation: rocket-wiggle 0.5s ease-in-out infinite;
    }
    @keyframes rocket-wiggle {
      0%, 100% { transform: rotate(-5deg); }
      50% { transform: rotate(5deg); }
    }
    .rocket-flame {
      position: absolute;
      bottom: -15px;
      left: 50%;
      transform: translateX(-50%);
      width: 20px;
      height: 25px;
      background: linear-gradient(180deg, #f97316 0%, #fbbf24 30%, transparent 100%);
      border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%;
      animation: flame-flicker 0.1s ease-in-out infinite;
      filter: blur(2px);
    }
    @keyframes flame-flicker {
      0%, 100% { transform: translateX(-50%) scaleY(1); opacity: 0.9; }
      50% { transform: translateX(-50%) scaleY(0.85); opacity: 1; }
    }

    .launch-btn-text { text-align: left; }
    .launch-title {
      font-size: 18px;
      font-weight: 800;
      color: white;
      letter-spacing: 0.1em;
    }
    .launch-countdown {
      font-family: var(--font-mono);
      font-size: 14px;
      font-weight: 600;
      color: var(--color-warning);
      margin-top: 4px;
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       🎬 IMMERSIVE OVERLAY
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .immersive-overlay {
      position: fixed;
      inset: 0;
      z-index: 100000;
      pointer-events: none;
      overflow: hidden;
    }
    .immersive-overlay > * { pointer-events: auto; }

    /* Screen Shake */
    .shake-light { animation: shake-light 0.4s ease-in-out; }
    .shake-medium { animation: shake-medium 0.5s ease-in-out; }
    .shake-heavy { animation: shake-heavy 0.6s ease-in-out; }

    @keyframes shake-light {
      0%, 100% { transform: translate(0, 0); }
      20% { transform: translate(-2px, -1px); }
      40% { transform: translate(2px, 1px); }
      60% { transform: translate(-1px, 2px); }
      80% { transform: translate(1px, -2px); }
    }
    @keyframes shake-medium {
      0%, 100% { transform: translate(0, 0) rotate(0); }
      10% { transform: translate(-4px, -3px) rotate(-0.5deg); }
      30% { transform: translate(4px, 3px) rotate(0.5deg); }
      50% { transform: translate(-3px, 4px) rotate(-0.3deg); }
      70% { transform: translate(3px, -4px) rotate(0.3deg); }
      90% { transform: translate(-4px, -3px) rotate(-0.5deg); }
    }
    @keyframes shake-heavy {
      0%, 100% { transform: translate(0, 0) rotate(0); }
      10% { transform: translate(-8px, -6px) rotate(-1deg); }
      20% { transform: translate(8px, 6px) rotate(1deg); }
      30% { transform: translate(-6px, 8px) rotate(-0.5deg); }
      40% { transform: translate(6px, -8px) rotate(0.5deg); }
      50% { transform: translate(-8px, 6px) rotate(-1deg); }
      60% { transform: translate(8px, -6px) rotate(1deg); }
      70% { transform: translate(-6px, -8px) rotate(-0.5deg); }
      80% { transform: translate(6px, 8px) rotate(0.5deg); }
      90% { transform: translate(-8px, -6px) rotate(-1deg); }
    }

    /* Cinema Bars */
    .cinema-bar {
      position: absolute;
      left: 0;
      right: 0;
      height: 50px;
      background: #000;
      z-index: 500;
    }
    .cinema-bar.top { top: 0; }
    .cinema-bar.bottom { bottom: 0; }

    /* Lens Flare - FIXED POSITIONING */
    .lens-flare {
      position: absolute;
      pointer-events: none;
      z-index: 50;
      transform: translate(-50%, -50%);
    }
    .flare-core {
      width: 30px;
      height: 30px;
      background: radial-gradient(circle, rgba(255,150,50,0.95) 0%, rgba(255,100,0,0.5) 40%, transparent 70%);
      border-radius: 50%;
      animation: flare-pulse 0.15s ease-in-out infinite;
    }
    .flare-ring {
      position: absolute;
      top: -15px;
      left: -15px;
      width: 60px;
      height: 60px;
      border: 2px solid rgba(255,150,50,0.4);
      border-radius: 50%;
    }
    .flare-streak {
      position: absolute;
      top: 10px;
      left: -80px;
      width: 190px;
      height: 8px;
      background: linear-gradient(90deg, transparent, rgba(255,180,80,0.4), transparent);
    }
    @keyframes flare-pulse {
      0%, 100% { transform: scale(1); opacity: 0.9; }
      50% { transform: scale(1.15); opacity: 1; }
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       🎛️ TOP BAR
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .top-bar {
      position: absolute;
      top: 60px;
      left: 20px;
      right: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      z-index: 400;
    }

    .exit-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 20px;
      background: rgba(239, 68, 68, 0.2);
      border: 1px solid rgba(239, 68, 68, 0.5);
      border-radius: 10px;
      color: var(--color-danger);
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .exit-btn:hover {
      background: rgba(239, 68, 68, 0.3);
      transform: scale(1.05);
      box-shadow: 0 0 25px var(--color-danger-glow);
    }

    .camera-selector {
      display: flex;
      gap: 4px;
      padding: 6px;
      margin-right: auto;
      margin-left: 20px;
    }
    .cam-btn {
      padding: 8px 16px;
      background: transparent;
      border: 1px solid transparent;
      border-radius: 6px;
      color: #6b7280;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.1em;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .cam-btn:hover { color: white; background: rgba(255,255,255,0.05); }
    .cam-btn.active {
      color: var(--color-primary);
      background: rgba(6, 182, 212, 0.15);
      border-color: var(--color-primary);
    }

    .scenario-controls {
      display: flex;
      gap: 8px;
      padding: 8px;
    }
    .scenario-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 10px 16px;
      background: transparent;
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 8px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .scenario-btn.success { color: #6b7280; }
    .scenario-btn.success:hover, .scenario-btn.success.active {
      color: var(--color-success);
      border-color: var(--color-success);
      background: rgba(16, 185, 129, 0.15);
    }
    .scenario-btn.failure { color: #6b7280; }
    .scenario-btn.failure:hover, .scenario-btn.failure.active {
      color: var(--color-danger);
      border-color: var(--color-danger);
      background: rgba(239, 68, 68, 0.15);
    }
    .scenario-btn.scrub { color: #6b7280; }
    .scenario-btn.scrub:hover, .scenario-btn.scrub.active {
      color: var(--color-warning);
      border-color: var(--color-warning);
      background: rgba(249, 115, 22, 0.15);
    }
    .scenario-btn.moon { color: #6b7280; }
    .scenario-btn.moon:hover, .scenario-btn.moon.active {
      color: #a78bfa;
      border-color: #a78bfa;
      background: rgba(167, 139, 250, 0.15);
    }
    .scenario-icon { font-size: 14px; }

    .reset-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 10px 16px;
      background: transparent;
      border: 1px solid rgba(6, 182, 212, 0.5);
      border-radius: 8px;
      color: var(--color-primary);
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .reset-btn:hover {
      background: rgba(6, 182, 212, 0.15);
      transform: scale(1.05);
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       📛 MISSION BADGE
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .mission-badge {
      position: absolute;
      top: 130px;
      left: 20px;
      padding: 16px 24px;
      z-index: 300;
      transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
      display: none;
    }
    .mission-badge.minimized { transform: scale(0.85); opacity: 0.9; }

    .badge-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .live-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 4px 12px;
      background: var(--color-danger);
      border-radius: 4px;
      color: white;
      font-size: 10px;
      font-weight: 800;
    }
    .live-dot {
      width: 6px;
      height: 6px;
      background: white;
      border-radius: 50%;
      animation: blink 1s infinite;
    }
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }
    .mission-time {
      font-family: var(--font-mono);
      font-size: 11px;
      color: #6b7280;
    }
    .mission-name {
      font-size: 1.8rem;
      font-weight: 800;
      color: var(--color-primary);
      text-shadow: 0 0 30px var(--color-primary-glow);
      margin-bottom: 8px;
    }
    .mission-details {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #9ca3af;
      font-size: 12px;
    }
    .detail-item { display: flex; align-items: center; gap: 4px; }
    .detail-icon { font-size: 14px; }
    .detail-divider { opacity: 0.3; }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       ⏱️ COUNTDOWN DISPLAY
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .countdown-wrapper {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
      z-index: 300;
      pointer-events: none;
      transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .countdown-wrapper.minimized {
      top: 140px;
      left: auto;
      right: 300px;
      transform: translate(0, 0) scale(0.35);
      transform-origin: top right;
    }
    .countdown-wrapper.hidden { opacity: 0; pointer-events: none; }

    .countdown-phase-label {
      font-size: 1.1rem;
      font-weight: 600;
      color: #9ca3af;
      letter-spacing: 0.4em;
      text-transform: uppercase;
      margin-bottom: 15px;
    }

    .countdown-display {
      display: flex;
      align-items: baseline;
      justify-content: center;
      font-family: var(--font-mono);
      font-weight: 900;
      transition: all 0.3s ease;
    }
    .countdown-prefix { font-size: 4rem; opacity: 0.7; }
    .countdown-sign { font-size: 5rem; margin: 0 5px; }
    .countdown-digits { font-size: 8rem; letter-spacing: 0.05em; }

    .countdown-display.cyan {
      color: #22d3ee;
      text-shadow: 0 0 60px rgba(34, 211, 238, 0.6), 0 0 120px rgba(34, 211, 238, 0.3);
    }
    .countdown-display.orange {
      color: #f97316;
      text-shadow: 0 0 60px rgba(249, 115, 22, 0.6), 0 0 120px rgba(249, 115, 22, 0.3);
    }
    .countdown-display.red {
      color: #ef4444;
      text-shadow: 0 0 60px rgba(239, 68, 68, 0.8), 0 0 120px rgba(239, 68, 68, 0.4);
      animation: countdown-pulse 0.5s ease-in-out infinite;
    }
    .countdown-display.green {
      color: #10b981;
      text-shadow: 0 0 60px rgba(16, 185, 129, 0.6), 0 0 120px rgba(16, 185, 129, 0.3);
    }
    @keyframes countdown-pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.02); }
    }

    .liftoff-explosion { position: relative; margin-top: 30px; }
    .explosion-text {
      font-size: 2.5rem;
      font-weight: 900;
      color: var(--color-warning);
      text-shadow: 0 0 40px var(--color-warning-glow);
      animation: liftoff-flash 0.2s infinite;
    }
    @keyframes liftoff-flash {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.8; transform: scale(1.05); }
    }

    /* Camera Controls Container */
    .camera-controls-top {
      position: absolute;
      top: 60px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 15px;
      z-index: 400;
    }

    /* Camera Badge */
    .camera-badge {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 20px;
    }
    .rec-indicator {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--color-danger);
      font-size: 10px;
      font-weight: 800;
    }
    .rec-dot {
      width: 8px;
      height: 8px;
      background: var(--color-danger);
      border-radius: 50%;
      animation: rec-blink 1s infinite;
    }
    @keyframes rec-blink {
      0%, 100% { opacity: 1; box-shadow: 0 0 10px var(--color-danger); }
      50% { opacity: 0.3; box-shadow: none; }
    }
    .camera-name {
      color: #9ca3af;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.15em;
    }

    /* Camera Tracking Mode Toggle */
    .tracking-mode-toggle {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      cursor: pointer;
      transition: all 0.2s ease;
      border: 1px solid var(--color-primary);
    }
    .tracking-mode-toggle:hover {
      background: rgba(6, 182, 212, 0.2);
      box-shadow: 0 0 15px var(--color-primary-glow);
    }
    .toggle-label {
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
      color: var(--color-primary);
      letter-spacing: 0.1em;
    }
    .toggle-icon {
      font-size: 14px;
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       📊 HORIZONTAL HUD - BOTTOM CENTER
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .hud-container-horizontal {
      position: absolute;
      bottom: 70px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 12px;
      z-index: 350;
      flex-wrap: wrap;
      justify-content: center;
      max-width: 95vw;
    }

    .hud-panel-h {
      padding: 14px 20px;
      min-width: 160px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.5), inset 0 1px 1px rgba(255,255,255,0.1);
      transition: all 0.3s ease;
    }

    .panel-title-h {
      font-size: 10px;
      font-weight: 800;
      color: #9ca3af;
      letter-spacing: 0.15em;
      margin-bottom: 10px;
      text-align: center;
      text-transform: uppercase;
    }

    /* Throttle Horizontal - ENHANCED */
    .throttle-panel-h { min-width: 220px; }
    .throttle-bar-h {
      position: relative;
      height: 32px;
      background: linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.15));
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid rgba(255,255,255,0.1);
      box-shadow: inset 0 2px 10px rgba(0,0,0,0.3);
    }
    .throttle-fill-h {
      height: 100%;
      background: linear-gradient(90deg, #059669, #10b981, #34d399);
      border-radius: 8px;
      transition: width 0.15s ease;
      box-shadow: 0 0 25px var(--color-success-glow), 0 0 50px var(--color-success-glow);
      position: relative;
    }
    .throttle-fill-h::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(255,255,255,0.3) 0%, transparent 50%, rgba(0,0,0,0.2) 100%);
      border-radius: 8px;
    }
    .throttle-value-h {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      font-family: var(--font-mono);
      font-size: 16px;
      font-weight: 800;
      color: white;
      text-shadow: 0 0 10px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.5);
    }

    /* Telemetry Bars Horizontal - ENHANCED */
    .altitude-panel-h, .speed-panel-h, .gforce-panel-h { min-width: 180px; }
    .telem-bar-h {
      position: relative;
      height: 28px;
      background: linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.15));
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid rgba(255,255,255,0.1);
      box-shadow: inset 0 2px 10px rgba(0,0,0,0.3);
    }
    .bar-fill-h {
      height: 100%;
      border-radius: 8px;
      transition: width 0.15s ease;
      position: relative;
    }
    .bar-fill-h::after {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(255,255,255,0.3) 0%, transparent 50%, rgba(0,0,0,0.2) 100%);
      border-radius: 8px;
    }
    .bar-fill-h.altitude {
      background: linear-gradient(90deg, #0891b2, #06b6d4, #22d3ee);
      box-shadow: 0 0 20px var(--color-primary-glow), 0 0 40px var(--color-primary-glow);
    }
    .bar-fill-h.speed {
      background: linear-gradient(90deg, #7c3aed, #8b5cf6, #a78bfa);
      box-shadow: 0 0 20px var(--color-purple-glow), 0 0 40px var(--color-purple-glow);
    }
    .bar-fill-h.gforce {
      background: linear-gradient(90deg, #ea580c, #f97316, #fb923c);
      box-shadow: 0 0 20px var(--color-warning-glow), 0 0 40px var(--color-warning-glow);
    }
    .bar-value-h {
      position: absolute;
      right: 12px;
      top: 50%;
      transform: translateY(-50%);
      font-family: var(--font-mono);
      font-size: 13px;
      font-weight: 800;
      color: white;
      text-shadow: 0 0 10px rgba(0,0,0,0.9), 0 2px 4px rgba(0,0,0,0.5);
    }

    /* Engine Grid Horizontal */
    .engines-panel-h { min-width: 120px; }
    .engine-grid-h {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      justify-content: center;
    }
    .engine-dot-h {
      width: 18px;
      height: 18px;
      background: linear-gradient(135deg, #1f2937, #374151);
      border-radius: 50%;
      border: 2px solid #4b5563;
      transition: all 0.15s ease;
      box-shadow: inset 0 2px 4px rgba(0,0,0,0.5);
    }
    .engine-dot-h.active {
      background: linear-gradient(135deg, #f97316, #fbbf24);
      border-color: #fcd34d;
      box-shadow: 0 0 20px rgba(249, 115, 22, 0.8), 0 0 40px rgba(249, 115, 22, 0.4);
      animation: engine-pulse 0.5s ease-in-out infinite;
    }
    @keyframes engine-pulse {
      0%, 100% { box-shadow: 0 0 20px rgba(249, 115, 22, 0.8); }
      50% { box-shadow: 0 0 30px rgba(249, 115, 22, 1), 0 0 50px rgba(249, 115, 22, 0.6); }
    }
    .engine-dot-h.center { order: 5; }
    .engine-dot-h.single {
      width: 32px;
      height: 32px;
    }

    /* Stage Indicator Horizontal - ENHANCED */
    .stage-panel-h { min-width: 200px; }
    .stage-indicator-h {
      display: flex;
      gap: 8px;
      justify-content: center;
    }
    .stage-block {
      padding: 8px 14px;
      background: linear-gradient(135deg, #1f2937, #374151);
      border: 2px solid #4b5563;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 800;
      color: #6b7280;
      transition: all 0.3s ease;
      text-shadow: 0 1px 2px rgba(0,0,0,0.5);
    }
    .stage-block.active {
      background: linear-gradient(135deg, rgba(16, 185, 129, 0.3), rgba(16, 185, 129, 0.1));
      border-color: var(--color-success);
      color: var(--color-success);
      box-shadow: 0 0 20px var(--color-success-glow), inset 0 0 10px rgba(16, 185, 129, 0.2);
      animation: stage-active-pulse 1s ease-in-out infinite;
    }
    @keyframes stage-active-pulse {
      0%, 100% { box-shadow: 0 0 20px var(--color-success-glow); }
      50% { box-shadow: 0 0 30px var(--color-success-glow), 0 0 50px var(--color-success-glow); }
    }
    .stage-block.separated {
      opacity: 0.35;
      text-decoration: line-through;
      border-color: #374151;
    }
    .stage-block.deployed {
      background: linear-gradient(135deg, rgba(139, 92, 246, 0.3), rgba(139, 92, 246, 0.1));
      border-color: var(--color-purple);
      color: var(--color-purple);
      box-shadow: 0 0 20px var(--color-purple-glow);
      animation: deploy-glow 1.5s ease-in-out infinite;
    }
    @keyframes deploy-glow {
      0%, 100% { box-shadow: 0 0 20px var(--color-purple-glow); }
      50% { box-shadow: 0 0 35px var(--color-purple-glow), 0 0 60px var(--color-purple-glow); }
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       📋 TIMELINE PANEL - RIGHT SIDE
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .timeline-panel-side {
      position: absolute;
      bottom: 70px;
      right: 20px;
      padding: 14px;
      max-height: 400px;
      overflow-y: auto;
      z-index: 350;
    }
    .timeline-title {
      font-size: 10px;
      font-weight: 700;
      color: #6b7280;
      letter-spacing: 0.15em;
      margin-bottom: 14px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .timeline-track {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .timeline-event {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 4px 0;
      opacity: 0.4;
      transition: all 0.3s ease;
    }
    .timeline-event.completed { opacity: 0.7; }
    .timeline-event.active { opacity: 1; }
    .event-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #374151;
      border: 2px solid #4b5563;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: all 0.3s ease;
    }
    .timeline-event.completed .event-dot {
      background: var(--color-success);
      border-color: var(--color-success);
    }
    .timeline-event.active .event-dot {
      background: var(--color-warning);
      border-color: var(--color-warning);
      box-shadow: 0 0 12px var(--color-warning-glow);
      animation: dot-pulse 1s infinite;
    }
    .timeline-event.failed .event-dot {
      background: var(--color-danger);
      border-color: var(--color-danger);
    }
    @keyframes dot-pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.2); }
    }
    .check { font-size: 8px; color: white; }
    .event-info {
      flex: 1;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .event-name {
      font-size: 9px;
      font-weight: 600;
      color: #9ca3af;
      letter-spacing: 0.05em;
    }
    .timeline-event.active .event-name { color: var(--color-warning); }
    .timeline-event.failed .event-name { color: var(--color-danger); }
    .event-time {
      font-family: var(--font-mono);
      font-size: 8px;
      color: #6b7280;
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       ⚠️ MAX-Q WARNING
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .maxq-banner {
      position: absolute;
      top: 220px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 400;
    }
    .maxq-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 16px 32px;
      background: linear-gradient(135deg, rgba(249, 115, 22, 0.3), rgba(234, 88, 12, 0.2));
      border: 2px solid var(--color-warning);
      border-radius: 12px;
      animation: maxq-flash 0.5s infinite;
    }
    @keyframes maxq-flash {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.8; }
    }
    .maxq-icon { font-size: 28px; margin-bottom: 4px; }
    .maxq-text {
      font-size: 24px;
      font-weight: 900;
      color: var(--color-warning);
      text-shadow: 0 0 20px var(--color-warning-glow);
    }
    .maxq-subtitle {
      font-size: 10px;
      color: #fbbf24;
      letter-spacing: 0.15em;
      margin-top: 4px;
    }
    .maxq-pulse {
      position: absolute;
      inset: -10px;
      border: 2px solid var(--color-warning);
      border-radius: 20px;
      animation: maxq-pulse-ring 1s infinite;
    }
    @keyframes maxq-pulse-ring {
      0% { transform: scale(1); opacity: 0.8; }
      100% { transform: scale(1.3); opacity: 0; }
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       📢 EVENT ANNOUNCEMENT OVERLAY
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .event-announcement {
      position: absolute;
      bottom: 220px;  /* Higher - above HUD */
      left: 50%;
      transform: translateX(-50%);
      z-index: 380;
      pointer-events: none;
      animation: announcement-in 0.3s ease-out, announcement-out 0.5s ease-in 2s forwards;
    }
    .event-announcement-text {
      font-family: var(--font-mono);
      font-size: 52px;
      font-weight: 900;
      color: white;
      text-shadow:
        0 0 30px var(--color-primary),
        0 0 60px var(--color-primary-glow),
        0 0 100px var(--color-primary-glow),
        0 4px 20px rgba(0,0,0,0.8);
      letter-spacing: 0.2em;
      white-space: nowrap;
      animation: text-glow 0.5s ease-in-out infinite alternate;
    }
    .event-announcement-glow {
      position: absolute;
      inset: -30px -50px;
      background: radial-gradient(ellipse, var(--color-primary-glow) 0%, transparent 70%);
      opacity: 0.5;
      filter: blur(20px);
      z-index: -1;
      animation: glow-pulse 0.8s ease-in-out infinite;
    }
    @keyframes announcement-in {
      0% { opacity: 0; transform: translateX(-50%) scale(0.5); }
      100% { opacity: 1; transform: translateX(-50%) scale(1); }
    }
    @keyframes announcement-out {
      0% { opacity: 1; transform: translateX(-50%) scale(1); }
      100% { opacity: 0; transform: translateX(-50%) scale(1.2) translateY(-20px); }
    }
    @keyframes text-glow {
      0% { text-shadow: 0 0 30px var(--color-primary), 0 0 60px var(--color-primary-glow); }
      100% { text-shadow: 0 0 50px var(--color-primary), 0 0 100px var(--color-primary-glow), 0 0 150px var(--color-primary-glow); }
    }
    @keyframes glow-pulse {
      0%, 100% { opacity: 0.4; transform: scale(1); }
      50% { opacity: 0.7; transform: scale(1.1); }
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       ⚠️ ANOMALY WARNING OVERLAY
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .anomaly-warning-overlay {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 420;
      pointer-events: none;
    }
    .anomaly-warning-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 30px 50px;
      background: linear-gradient(135deg, rgba(239, 68, 68, 0.4), rgba(185, 28, 28, 0.3));
      border: 3px solid var(--color-danger);
      border-radius: 16px;
      animation: anomaly-flash 0.3s infinite;
      position: relative;
      overflow: hidden;
    }
    .warning-stripes {
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(
        45deg,
        transparent,
        transparent 10px,
        rgba(239, 68, 68, 0.1) 10px,
        rgba(239, 68, 68, 0.1) 20px
      );
      animation: stripes-move 1s linear infinite;
    }
    @keyframes stripes-move {
      0% { transform: translateX(0); }
      100% { transform: translateX(28px); }
    }
    @keyframes anomaly-flash {
      0%, 100% { opacity: 1; box-shadow: 0 0 30px var(--color-danger-glow), inset 0 0 30px rgba(239, 68, 68, 0.2); }
      50% { opacity: 0.85; box-shadow: 0 0 60px var(--color-danger-glow), inset 0 0 50px rgba(239, 68, 68, 0.3); }
    }
    .warning-icon {
      font-size: 60px;
      animation: icon-shake 0.1s infinite;
      position: relative;
      z-index: 1;
    }
    @keyframes icon-shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-3px) rotate(-2deg); }
      75% { transform: translateX(3px) rotate(2deg); }
    }
    .warning-text {
      font-family: var(--font-mono);
      font-size: 36px;
      font-weight: 900;
      color: var(--color-danger);
      text-shadow: 0 0 30px var(--color-danger-glow);
      letter-spacing: 0.15em;
      margin-top: 10px;
      position: relative;
      z-index: 1;
    }
    .warning-subtext {
      font-family: var(--font-mono);
      font-size: 12px;
      color: #fca5a5;
      letter-spacing: 0.2em;
      margin-top: 8px;
      position: relative;
      z-index: 1;
    }
    .warning-data {
      display: flex;
      gap: 20px;
      margin-top: 16px;
      position: relative;
      z-index: 1;
    }
    .data-item {
      font-family: var(--font-mono);
      font-size: 11px;
      color: #fca5a5;
      padding: 4px 12px;
      background: rgba(0,0,0,0.5);
      border: 1px solid var(--color-danger);
      border-radius: 4px;
    }
    .data-item.blink { animation: data-blink 0.5s infinite; }
    .data-item.blink.delay1 { animation-delay: 0.15s; }
    .data-item.blink.delay2 { animation-delay: 0.3s; }
    @keyframes data-blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       🔴 ANOMALY MODE FOR TELEMETRY BARS
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .hud-container-horizontal.anomaly {
      animation: hud-shake 0.15s infinite;
    }
    @keyframes hud-shake {
      0%, 100% { transform: translateX(0); }
      25% { transform: translateX(-2px); }
      75% { transform: translateX(2px); }
    }
    .hud-panel-h.anomaly {
      border-color: var(--color-danger) !important;
      box-shadow: 0 0 20px var(--color-danger-glow), inset 0 0 15px rgba(239, 68, 68, 0.1);
      animation: panel-flash 0.3s infinite;
    }
    @keyframes panel-flash {
      0%, 100% { border-color: var(--color-danger); }
      50% { border-color: #fca5a5; }
    }
    .throttle-fill-h.anomaly {
      background: linear-gradient(90deg, #b91c1c, var(--color-danger)) !important;
      box-shadow: 0 0 20px var(--color-danger-glow) !important;
      animation: fill-flicker 0.2s infinite;
    }
    .bar-fill-h.anomaly {
      background: linear-gradient(90deg, #b91c1c, var(--color-danger)) !important;
      box-shadow: 0 0 20px var(--color-danger-glow) !important;
      animation: fill-flicker 0.2s infinite;
    }
    @keyframes fill-flicker {
      0%, 100% { opacity: 1; }
      30% { opacity: 0.6; }
      60% { opacity: 0.9; }
    }
    .bar-value-h.anomaly, .throttle-value-h.anomaly {
      color: var(--color-danger) !important;
      animation: value-blink 0.25s infinite;
    }
    @keyframes value-blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }
    .panel-title-h.anomaly-text {
      color: var(--color-danger) !important;
    }
    .engine-dot-h.anomaly {
      border-color: var(--color-danger) !important;
      animation: engine-anomaly 0.2s infinite;
    }
    .engine-dot-h.anomaly.active {
      background: var(--color-danger) !important;
      box-shadow: 0 0 15px var(--color-danger-glow) !important;
    }
    @keyframes engine-anomaly {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       🎉 RESULT OVERLAYS
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .result-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 450;
      animation: overlay-fade-in 0.5s ease;
    }
    @keyframes overlay-fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .result-overlay.success {
      background: radial-gradient(ellipse at center, rgba(16, 185, 129, 0.15) 0%, rgba(0,0,0,0.8) 100%);
    }
    .result-overlay.failure {
      background: radial-gradient(ellipse at center, rgba(239, 68, 68, 0.15) 0%, rgba(0,0,0,0.8) 100%);
    }
    .result-overlay.scrubbed {
      background: radial-gradient(ellipse at center, rgba(249, 115, 22, 0.15) 0%, rgba(0,0,0,0.8) 100%);
    }

    .result-content {
      text-align: center;
      animation: content-scale 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    @keyframes content-scale {
      from { transform: scale(0.8); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }

    .result-icon-wrapper {
      position: relative;
      width: 120px;
      height: 120px;
      margin: 0 auto 30px;
    }
    .result-icon {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
    }
    .success-icon {
      background: var(--color-success);
      box-shadow: 0 0 60px var(--color-success-glow);
    }
    .failure-icon {
      background: var(--color-danger);
      box-shadow: 0 0 60px var(--color-danger-glow);
    }
    .scrubbed-icon {
      background: var(--color-warning);
      box-shadow: 0 0 60px var(--color-warning-glow);
    }
    .result-icon svg { width: 50px; height: 50px; color: white; }
    .result-ring {
      position: absolute;
      inset: -20px;
      border: 3px solid var(--color-success);
      border-radius: 50%;
      animation: result-ring-expand 1.5s ease-out infinite;
    }
    .result-ring.failure { border-color: var(--color-danger); }
    .result-ring.scrubbed { border-color: var(--color-warning); }
    .result-ring.delay { animation-delay: 0.5s; }
    @keyframes result-ring-expand {
      0% { transform: scale(0.8); opacity: 1; }
      100% { transform: scale(1.5); opacity: 0; }
    }

    .result-title {
      font-size: 3.5rem;
      font-weight: 900;
      color: var(--color-success);
      text-shadow: 0 0 60px var(--color-success-glow);
      margin-bottom: 15px;
    }
    .result-title.failure {
      color: var(--color-danger);
      text-shadow: 0 0 60px var(--color-danger-glow);
    }
    .result-title.scrubbed {
      color: var(--color-warning);
      text-shadow: 0 0 60px var(--color-warning-glow);
    }
    .result-subtitle {
      font-size: 1.2rem;
      color: #9ca3af;
      margin-bottom: 30px;
    }
    .result-stats {
      display: flex;
      justify-content: center;
      gap: 50px;
    }
    .result-stats .stat { text-align: center; }
    .result-stats .stat-value {
      display: block;
      font-family: var(--font-mono);
      font-size: 2rem;
      font-weight: 700;
      color: white;
    }
    .result-stats .stat-label {
      font-size: 12px;
      color: #6b7280;
    }
    .failure-details {
      display: flex;
      justify-content: center;
      gap: 30px;
      margin-top: 20px;
    }
    .failure-details .detail {
      font-family: var(--font-mono);
      font-size: 14px;
      color: #9ca3af;
    }
    .scrub-details {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      margin-top: 20px;
    }
    .scrub-details .detail {
      font-family: var(--font-mono);
      font-size: 14px;
      color: #9ca3af;
    }
    .failure-static {
      position: absolute;
      inset: 0;
      background: url('data:image/svg+xml,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(%23noise)"/></svg>');
      opacity: 0.03;
      pointer-events: none;
      animation: static-flicker 0.1s infinite;
    }
    @keyframes static-flicker {
      0%, 100% { opacity: 0.02; }
      50% { opacity: 0.04; }
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       🎬 CINEMATIC CAMERA CONTROLS
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .cinematic-cameras {
      position: absolute;
      bottom: 180px;
      left: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 14px 16px;
      z-index: 400;
      border: 1px solid rgba(139, 92, 246, 0.4);
      background: rgba(0, 0, 0, 0.85);
      border-radius: 14px;
    }
    .cinema-label {
      font-size: 11px;
      font-weight: 700;
      color: var(--color-purple);
      letter-spacing: 0.15em;
      text-align: center;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(139, 92, 246, 0.3);
    }
    .cinema-cam-btn {
      display: flex;
      align-items: center;
      justify-content: flex-start;
      gap: 10px;
      padding: 10px 14px;
      background: rgba(139, 92, 246, 0.1);
      border: 1px solid rgba(139, 92, 246, 0.3);
      border-radius: 8px;
      color: #9ca3af;
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      min-width: 120px;
    }
    .cinema-cam-btn:hover {
      background: rgba(139, 92, 246, 0.2);
      border-color: var(--color-purple);
      color: var(--color-purple);
      transform: translateX(4px);
    }
    .cinema-cam-btn.active {
      background: linear-gradient(135deg, rgba(139, 92, 246, 0.3) 0%, rgba(168, 85, 247, 0.2) 100%);
      border-color: var(--color-purple);
      color: white;
      box-shadow: 0 0 20px var(--color-purple-glow), inset 0 0 15px rgba(139, 92, 246, 0.2);
    }
    .cam-icon { font-size: 14px; }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       📋 ENHANCED MISSION INFO CARD
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .mission-info-card {
      position: absolute;
      top: 130px;
      left: 20px;
      width: 260px;
      padding: 14px;
      z-index: 350;
      border: 1px solid rgba(6, 182, 212, 0.3);
    }
    .mic-header { margin-bottom: 12px; }
    .mic-live-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 4px 12px;
      background: rgba(239, 68, 68, 0.2);
      border: 1px solid var(--color-danger);
      border-radius: 20px;
      font-size: 10px;
      font-weight: 700;
      color: var(--color-danger);
      letter-spacing: 0.15em;
    }
    .live-pulse {
      width: 8px;
      height: 8px;
      background: var(--color-danger);
      border-radius: 50%;
      animation: live-blink 1s infinite;
    }
    @keyframes live-blink {
      0%, 100% { opacity: 1; box-shadow: 0 0 10px var(--color-danger); }
      50% { opacity: 0.5; box-shadow: none; }
    }
    .mic-name {
      font-size: 22px;
      font-weight: 800;
      color: white;
      letter-spacing: 0.05em;
      margin-bottom: 16px;
      text-shadow: 0 0 20px var(--color-primary-glow);
    }
    .mic-details {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 16px;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .mic-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .mic-label {
      font-size: 10px;
      font-weight: 600;
      color: #6b7280;
      letter-spacing: 0.1em;
    }
    .mic-value {
      font-size: 12px;
      font-weight: 600;
      color: var(--color-primary);
      font-family: var(--font-mono);
    }
    .mic-stats {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 16px;
    }
    .mic-stat {
      flex: 1;
      text-align: center;
      padding: 10px 8px;
      background: rgba(6, 182, 212, 0.1);
      border: 1px solid rgba(6, 182, 212, 0.2);
      border-radius: 8px;
    }
    .mic-stat .stat-num {
      display: block;
      font-family: var(--font-mono);
      font-size: 18px;
      font-weight: 700;
      color: white;
    }
    .mic-stat .stat-unit {
      font-size: 8px;
      color: #6b7280;
      letter-spacing: 0.1em;
    }
    .mic-trajectory {
      padding: 12px;
      background: rgba(0,0,0,0.3);
      border-radius: 8px;
    }
    .traj-label {
      font-size: 9px;
      font-weight: 600;
      color: #6b7280;
      letter-spacing: 0.15em;
      margin-bottom: 8px;
    }
    .traj-bar {
      position: relative;
      height: 8px;
      background: rgba(255,255,255,0.1);
      border-radius: 4px;
      overflow: hidden;
      margin-bottom: 6px;
    }
    .traj-planned {
      position: absolute;
      inset: 0;
      background: repeating-linear-gradient(90deg, rgba(139, 92, 246, 0.3) 0px, rgba(139, 92, 246, 0.3) 4px, transparent 4px, transparent 8px);
    }
    .traj-actual {
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      background: linear-gradient(90deg, var(--color-success), var(--color-primary));
      box-shadow: 0 0 10px var(--color-success-glow);
      transition: width 0.3s ease;
    }
    .traj-info {
      text-align: center;
      font-size: 11px;
      font-weight: 700;
    }
    .traj-info .nominal { color: var(--color-success); }
    .traj-info .warning { color: var(--color-warning); }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       🎯 GO/NO-GO POLL OVERLAY
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .gonogo-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(0,0,0,0.8);
      z-index: 500;
      animation: fadeIn 0.3s ease;
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .gonogo-panel {
      width: 800px;
      max-width: 95vw;
      max-height: 90vh;
      padding: 24px;
      border: 2px solid var(--color-primary);
      box-shadow: 0 0 60px var(--color-primary-glow);
      overflow-y: auto;
    }
    .gonogo-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 16px;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .gonogo-header-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .gonogo-header-right {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .gonogo-icon { font-size: 32px; }
    .gonogo-title-group {
      display: flex;
      flex-direction: column;
    }
    .gonogo-title {
      font-size: 20px;
      font-weight: 900;
      color: white;
      letter-spacing: 0.1em;
    }
    .gonogo-subtitle {
      font-size: 10px;
      color: #6b7280;
      letter-spacing: 0.15em;
    }
    .gonogo-time {
      font-family: var(--font-mono);
      font-size: 18px;
      font-weight: 700;
      color: var(--color-warning);
      padding: 6px 12px;
      background: rgba(245, 158, 11, 0.1);
      border: 1px solid rgba(245, 158, 11, 0.3);
      border-radius: 6px;
    }
    .gonogo-close {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      background: rgba(239, 68, 68, 0.2);
      border: 1px solid rgba(239, 68, 68, 0.5);
      border-radius: 8px;
      color: var(--color-danger);
      font-size: 16px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .gonogo-close:hover {
      background: rgba(239, 68, 68, 0.4);
      transform: scale(1.1);
    }
    .gonogo-progress {
      position: relative;
      height: 24px;
      background: rgba(255,255,255,0.05);
      border-radius: 12px;
      margin-bottom: 16px;
      overflow: hidden;
    }
    .gonogo-progress-bar {
      height: 100%;
      background: linear-gradient(90deg, var(--color-primary) 0%, var(--color-success) 100%);
      border-radius: 12px;
      transition: width 0.3s ease;
    }
    .gonogo-progress-text {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
      color: white;
      text-shadow: 0 1px 2px rgba(0,0,0,0.5);
    }
    .gonogo-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 16px;
    }
    .gonogo-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 10px 6px;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 8px;
      transition: all 0.3s ease;
    }
    .gonogo-item.pending {
      opacity: 0.5;
    }
    .gonogo-item.checking {
      border-color: var(--color-warning);
      animation: check-pulse 0.5s infinite;
    }
    @keyframes check-pulse {
      0%, 100% { box-shadow: 0 0 10px var(--color-warning-glow); }
      50% { box-shadow: 0 0 20px var(--color-warning-glow); }
    }
    .gonogo-item.go {
      border-color: var(--color-success);
      background: rgba(16, 185, 129, 0.1);
      box-shadow: 0 0 15px var(--color-success-glow);
    }
    .gonogo-item.nogo {
      border-color: var(--color-danger);
      background: rgba(239, 68, 68, 0.1);
      box-shadow: 0 0 15px var(--color-danger-glow);
      animation: nogo-flash 0.3s infinite;
    }
    @keyframes nogo-flash {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.7; }
    }
    .sys-indicator {
      font-size: 18px;
      margin-bottom: 4px;
    }
    .indicator-pending { color: #6b7280; }
    .indicator-checking { color: var(--color-warning); animation: spin 1s linear infinite; }
    .indicator-go { color: var(--color-success); }
    .indicator-nogo { color: var(--color-danger); font-weight: bold; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .sys-info {
      text-align: center;
      margin-bottom: 4px;
    }
    .sys-code {
      font-family: var(--font-mono);
      font-size: 12px;
      font-weight: 800;
      color: white;
    }
    .sys-name {
      font-size: 7px;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .sys-status { font-size: 10px; }
    .status-text {
      font-family: var(--font-mono);
      font-weight: 700;
      letter-spacing: 0.05em;
    }
    .status-text.pending { color: #6b7280; }
    .status-text.checking { color: var(--color-warning); }
    .status-text.go { color: var(--color-success); }
    .status-text.nogo { color: var(--color-danger); }
    .gonogo-result {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      padding: 20px;
      text-align: center;
      border-radius: 12px;
      background: rgba(239, 68, 68, 0.15);
      border: 2px solid var(--color-danger);
    }
    .gonogo-result.all-go {
      background: rgba(16, 185, 129, 0.15);
      border-color: var(--color-success);
    }
    .result-icon-success {
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      font-weight: bold;
      color: var(--color-success);
      background: rgba(16, 185, 129, 0.2);
      border-radius: 50%;
      animation: result-pop 0.5s ease-out;
    }
    .result-icon-fail {
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      color: var(--color-danger);
      background: rgba(239, 68, 68, 0.2);
      border-radius: 50%;
      animation: result-pop 0.5s ease-out;
    }
    @keyframes result-pop {
      from { transform: scale(0); }
      to { transform: scale(1); }
    }
    .result-text-group {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
    }
    .result-title {
      font-size: 20px;
      font-weight: 900;
      color: var(--color-success);
      letter-spacing: 0.1em;
    }
    .result-title.abort { color: var(--color-danger); }
    .result-subtitle {
      font-size: 11px;
      color: #9ca3af;
      letter-spacing: 0.1em;
    }

    /* ═══════════════════════════════════════════════════════════════════════════════════
       📊 PHASE STACK TIMELINE
       ═══════════════════════════════════════════════════════════════════════════════════ */
    .phase-stack {
      position: absolute;
      top: 130px;
      right: 20px;
      width: 260px;
      max-height: 350px;
      padding: 14px;
      overflow-y: auto;
      z-index: 350;
      border: 1px solid rgba(139, 92, 246, 0.3);
    }
    .phase-stack-title {
      font-size: 10px;
      font-weight: 700;
      color: var(--color-purple);
      letter-spacing: 0.15em;
      margin-bottom: 14px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(139, 92, 246, 0.2);
    }
    .phase-stack-track {
      display: flex;
      flex-direction: column;
      gap: 0;
    }
    .phase-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 8px 0;
      opacity: 0.4;
      transition: all 0.3s ease;
    }
    .phase-item.completed { opacity: 0.7; }
    .phase-item.active { opacity: 1; }
    .phase-time {
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 600;
      color: #6b7280;
      min-width: 50px;
      text-align: right;
    }
    .phase-item.active .phase-time { color: var(--color-warning); }
    .phase-dot-wrapper {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .phase-connector-line {
      position: absolute;
      top: 14px;
      width: 2px;
      height: calc(100% + 8px);
      background: rgba(255,255,255,0.1);
    }
    .phase-item:last-child .phase-connector-line { display: none; }
    .phase-item.completed .phase-connector-line { background: var(--color-success); }
    .phase-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: #374151;
      border: 2px solid #4b5563;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 8px;
      color: white;
      z-index: 1;
    }
    .phase-item.completed .phase-dot {
      background: var(--color-success);
      border-color: var(--color-success);
    }
    .phase-item.active .phase-dot {
      background: var(--color-warning);
      border-color: var(--color-warning);
      box-shadow: 0 0 15px var(--color-warning-glow);
    }
    .active-pulse {
      width: 6px;
      height: 6px;
      background: white;
      border-radius: 50%;
      animation: active-dot-pulse 1s infinite;
    }
    @keyframes active-dot-pulse {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.5); opacity: 0.5; }
    }
    .phase-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .phase-label {
      font-size: 11px;
      font-weight: 700;
      color: #9ca3af;
    }
    .phase-item.active .phase-label { color: var(--color-warning); }
    .phase-desc {
      font-size: 9px;
      color: #6b7280;
    }

    /* ═══════════════════════════════════════════════════════════════════════════
       📹 PiP (Picture-in-Picture) STYLES
       ═══════════════════════════════════════════════════════════════════════════ */
    .pip-container {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: all;
      z-index: 100;
    }

    .pip-container:not(:has(.dragging)) {
      pointer-events: none;
    }

    .pip-window {
      position: absolute;
      background: rgba(0, 0, 0, 0.85);
      border-radius: 8px;
      overflow: hidden;
      pointer-events: all;
      cursor: grab;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5), 0 0 1px rgba(0, 255, 255, 0.3);
      user-select: none;
    }

    .pip-window:hover {
      transform: scale(1.02);
      box-shadow: 0 6px 30px rgba(0, 0, 0, 0.6), 0 0 2px rgba(0, 255, 255, 0.5);
    }

    .pip-window.dragging {
      cursor: grabbing !important;
      transform: scale(1.05);
      box-shadow: 0 10px 50px rgba(0, 0, 0, 0.8), 0 0 8px rgba(0, 255, 255, 0.8);
      transition: none;
      z-index: 150;
    }

    .pip-window.expanded {
      z-index: 110;
      box-shadow: 0 8px 40px rgba(0, 0, 0, 0.7), 0 0 4px rgba(0, 255, 255, 0.6);
    }

    .pip-window.fullscreen-peek {
      position: fixed !important;
      top: 50% !important;
      left: 50% !important;
      transform: translate(-50%, -50%) !important;
      width: 80vw !important;
      height: 80vh !important;
      z-index: 200;
      box-shadow: 0 0 100px rgba(0, 0, 0, 0.9), 0 0 10px rgba(0, 255, 255, 0.8);
    }

    .pip-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 10px;
      background: linear-gradient(180deg, rgba(0, 255, 255, 0.15) 0%, transparent 100%);
      border-bottom: 1px solid rgba(0, 255, 255, 0.2);
    }

    .pip-label {
      font-family: 'JetBrains Mono', monospace;
      font-size: 10px;
      font-weight: 700;
      color: #00ffff;
      text-transform: uppercase;
      letter-spacing: 1px;
      text-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
    }

    .pip-close {
      width: 18px;
      height: 18px;
      border: none;
      background: rgba(255, 100, 100, 0.2);
      color: #ff6666;
      border-radius: 50%;
      cursor: pointer;
      font-size: 14px;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }

    .pip-close:hover {
      background: rgba(255, 100, 100, 0.4);
      color: #fff;
      transform: scale(1.1);
    }

    .pip-canvas {
      width: 100%;
      height: calc(100% - 30px);
      display: block;
    }

    .pip-border {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      border: 1px solid rgba(0, 255, 255, 0.3);
      border-radius: 8px;
      pointer-events: none;
    }

    .pip-window:hover .pip-border {
      border-color: rgba(0, 255, 255, 0.6);
    }

    /* PiP importance indicator */
    .pip-window::before {
      content: '';
      position: absolute;
      top: 4px;
      right: 30px;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #00ff00;
      box-shadow: 0 0 6px #00ff00;
      animation: pip-pulse 2s infinite;
    }

    @keyframes pip-pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(0.8); }
    }

    /* Responsive */
    @media (max-width: 1200px) {
      .hud-container-horizontal { gap: 8px; }
      .hud-panel-h { min-width: 120px; padding: 10px 12px; }
      .countdown-digits { font-size: 5rem; }
    }
    @media (max-width: 768px) {
      .top-bar { flex-wrap: wrap; gap: 10px; }
      .camera-selector { display: none; }
      .hud-container-horizontal { bottom: 60px; gap: 6px; }
      .hud-panel-h { min-width: 100px; padding: 8px 10px; }
      .timeline-panel-side { display: none; }
      .countdown-digits { font-size: 3.5rem; }
      .result-title { font-size: 2rem; }
    }
  `]
})
export class ExtremeGlobeComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('globeCanvas') canvasRef!: ElementRef<HTMLDivElement>;

  @Input() set launchSites(value: LaunchSiteGlobeData[]) {
    this.sites.set(value || []);
    if (this.isInitialized) this.updateSiteMarkers();
  }

  @Input() set orbitingSatellites(value: Satellite[]) {
    this.satellites.set(value || []);
    if (this.isInitialized) this.updateOrbitVisualization();
  }

  @Output() siteSelected = new EventEmitter<LaunchSiteGlobeData | null>();
  @Output() launchModeExited = new EventEmitter<void>();
  @Output() missionCompleted = new EventEmitter<{success: boolean, missionId: number}>();
  @Output() missionScrubbed = new EventEmitter<{missionId: number, reason: string}>();

  private ngZone = inject(NgZone);

  // State signals
  loading = signal(true);
  loadingText = signal('Initializing systems...');
  loadingProgress = signal(0);
  autoRotate = signal(true);
  showOrbits = signal(true);
  showLabels = signal(true);
  sites = signal<LaunchSiteGlobeData[]>([]);
  satellites = signal<Satellite[]>([]);
  currentMission = signal<any>(null);
  showLaunchButton = signal(false);
  selectedSatelliteInfo = signal<Satellite | null>(null);
  selectedOrbitInfo = signal<typeof ORBIT_CONFIGS[OrbitType] | null>(null);
  selectedSite = signal<LaunchSiteGlobeData | null>(null);
  selectedOrbit = signal<OrbitType | null>(null);

  // Orbit types for legend
  orbitTypes = Object.values(ORBIT_CONFIGS);
  legendMinimized = signal(false);

  // Drag detection to prevent accidental clicks
  private isDragging = false;
  private mouseDownTime = 0;

  // Immersive Mode
  isImmersiveMode = signal(false);
  selectedScenario = signal<LaunchScenario>('SUCCESS');
  // Camera shake state (not CSS shake!)
  private cameraShakeIntensity = 0;
  private cameraShakeDecay = 0.95;
  private originalCameraPosition = new THREE.Vector3();
  shakeIntensity = signal<'none' | 'light' | 'medium' | 'heavy'>('none'); // Keep for backwards compat but won't use CSS
  chromaticAberration = signal(false);
  countdownMinimized = signal(false);
  currentCamera = signal<CameraMode>('LAUNCH_PAD');
  launchPhase = signal<LaunchPhase>('PRE_LAUNCH');
  missionTime = signal(0);
  fairingSeparated = signal(false);
  payloadDeployed = signal(false);
  showLensFlare = signal(false);
  lensFlarePosition = signal({ x: 0, y: 0 });
  stage2EngineActive = signal(false);

  // Camera Tracking Mode: AUTO = cinematic auto-tracking, FREE = user controls camera
  cameraTrackingMode = signal<'AUTO' | 'FREE'>('AUTO');

  // Event Announcement System
  eventAnnouncement = signal<string | null>(null);
  anomalyMode = signal(false);
  anomalyWarning = signal(false);

  engineStatus = signal<boolean[]>(Array(9).fill(false));

  // === NEW ENHANCED FEATURES ===
  // Go/No-Go Poll System
  showGoNoGoPoll = signal(false);
  goNoGoComplete = signal(false);
  noGoSystem = signal<string | null>(null); // Track which system caused scrub
  subsystemChecks = signal<SubsystemCheck[]>([
    { id: 'prop', name: 'PROPULSION', code: 'PROP', status: 'PENDING' },
    { id: 'gnc', name: 'GUIDANCE NAV', code: 'GNC', status: 'PENDING' },
    { id: 'comms', name: 'COMMUNICATIONS', code: 'COMMS', status: 'PENDING' },
    { id: 'struct', name: 'STRUCTURES', code: 'STRUCT', status: 'PENDING' },
    { id: 'payload', name: 'PAYLOAD', code: 'PAYLOAD', status: 'PENDING' },
    { id: 'range', name: 'RANGE SAFETY', code: 'RANGE', status: 'PENDING' },
    { id: 'weather', name: 'WEATHER', code: 'WX', status: 'PENDING' },
    { id: 'flight', name: 'FLIGHT DIRECTOR', code: 'FD', status: 'PENDING' }
  ]);

  // Computed properties for Go/No-Go progress
  goNoGoPolledCount = computed(() => this.subsystemChecks().filter(s => s.status !== 'PENDING').length);
  goNoGoProgress = computed(() => (this.goNoGoPolledCount() / this.subsystemChecks().length) * 100);

  // Cinematic Camera System
  cinematicCamera = signal<CinematicCameraMode>('PAD_CAM');
  showTelemetryOverlay = signal(true);

  // Trajectory Visualization
  plannedTrajectory = signal<TrajectoryPoint[]>([]);
  actualTrajectory = signal<TrajectoryPoint[]>([]);
  trajectoryDeviation = signal(0); // percentage deviation from planned

  // Enhanced Phase Timeline (adapted for T-52 start)
  phaseTimeline = signal<PhaseTimelineItem[]>([
    { id: 'PRE_LAUNCH', label: 'SYSTEMS CHECK', triggerTime: -52, status: 'pending', description: 'Final systems verification' },
    { id: 'COUNTDOWN', label: 'COUNTDOWN', triggerTime: -52, status: 'pending', description: 'Terminal countdown initiated' },
    { id: 'IGNITION', label: 'IGNITION', triggerTime: -3, status: 'pending', description: 'Engine ignition sequence' },
    { id: 'LIFTOFF', label: 'LIFTOFF', triggerTime: 0, status: 'pending', description: 'Vehicle has cleared the tower' },
    { id: 'MAX_Q', label: 'MAX-Q', triggerTime: 62, status: 'pending', description: 'Maximum dynamic pressure' },
    { id: 'MECO', label: 'MECO', triggerTime: 156, status: 'pending', description: 'Main engine cutoff' },
    { id: 'STAGE_SEP', label: 'STAGE SEP', triggerTime: 159, status: 'pending', description: 'Stage separation confirmed' },
    { id: 'SES1', label: 'SES-1', triggerTime: 166, status: 'pending', description: 'Second engine start 1' },
    { id: 'FAIRING_SEP', label: 'FAIRING SEP', triggerTime: 215, status: 'pending', description: 'Fairing jettison' },
    { id: 'COAST', label: 'COAST', triggerTime: 400, status: 'pending', description: 'Coast phase' },
    { id: 'SES2', label: 'SES-2', triggerTime: 450, status: 'pending', description: 'Second engine start 2' },
    { id: 'SECO', label: 'SECO', triggerTime: 525, status: 'pending', description: 'Second engine cutoff' },
    { id: 'DEPLOY', label: 'DEPLOY', triggerTime: 560, status: 'pending', description: 'Payload deployment' }
  ]);

  // Detailed Mission Info
  missionDetails = signal({
    missionName: '',
    customer: '',
    payloadMass: 0,
    targetOrbit: '',
    launchWindow: '',
    weatherStatus: 'GO',
    probability: 95,
    flightNumber: 0
  });

  telemetry = signal({
    altitude: 0,
    velocity: 0,
    downrange: 0,
    gForce: 1.0,
    throttle: 0,
    maxQ: false,
    stage: 1
  });

  cameraAngles = [
    { id: 'LAUNCH_PAD' as CameraMode, label: 'PAD' },
    { id: 'TRACKING_WIDE' as CameraMode, label: 'WIDE' },
    { id: 'TRACKING_CLOSE' as CameraMode, label: 'CLOSE' },
    { id: 'ONBOARD' as CameraMode, label: 'ONBOARD' },
    { id: 'CHASE' as CameraMode, label: 'CHASE' },
  ];

  missionPhases = [
    { id: 'COUNTDOWN', label: 'COUNTDOWN', time: 'T-50' },
    { id: 'IGNITION', label: 'IGNITION', time: 'T-3' },
    { id: 'LIFTOFF', label: 'LIFTOFF', time: 'T+0' },
    { id: 'MAX_Q', label: 'MAX-Q', time: 'T+62' },
    { id: 'MECO', label: 'MECO', time: 'T+156' },
    { id: 'STAGE_SEP', label: 'SEPARATION', time: 'T+159' },
    { id: 'SES1', label: 'SES-1', time: 'T+166' },
    { id: 'FAIRING_SEP', label: 'FAIRING', time: 'T+215' },
    { id: 'COAST', label: 'COAST', time: 'T+400' },
    { id: 'SES2', label: 'SES-2', time: 'T+450' },
    { id: 'SECO', label: 'SECO', time: 'T+525' },
    { id: 'DEPLOY', label: 'DEPLOY', time: 'T+560' },
  ];

  // Moon mission timeline phases
  moonMissionPhases = [
    { id: 'COUNTDOWN', label: 'COUNTDOWN', time: 'T-50' },
    { id: 'IGNITION', label: 'IGNITION', time: 'T-3' },
    { id: 'LIFTOFF', label: 'LIFTOFF', time: 'T+0' },
    { id: 'MAX_Q', label: 'MAX-Q', time: 'T+25' },
    { id: 'MECO', label: 'MECO', time: 'T+45' },
    { id: 'STAGE_SEP', label: 'SEPARATION', time: 'T+50' },
    { id: 'TLI', label: 'TLI BURN', time: 'T+55' },
    { id: 'MOON_COAST', label: 'LUNAR COAST', time: 'T+70' },
    { id: 'LOI', label: 'LOI BURN', time: 'T+95' },
    { id: 'DEORBIT', label: 'DEORBIT', time: 'T+110' },
    { id: 'BELLY_FLOP', label: 'FLIP', time: 'T+120' },
    { id: 'TERMINAL', label: 'DESCENT', time: 'T+145' },
    { id: 'TOUCHDOWN', label: 'TOUCHDOWN', time: 'T+158' },
  ];

  // Dynamic phases based on scenario
  get currentMissionPhases() {
    return this.selectedScenario() === 'MOON' ? this.moonMissionPhases : this.missionPhases;
  }

  Math = Math;

  // THREE.JS
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private earth!: THREE.Group;
  private clock = new THREE.Clock();
  private isInitialized = false;
  private textureLoader = new THREE.TextureLoader();
  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private isZoomingToSite = false; // Flag to prevent controls interference during zoom

  private siteMarkers: SiteMarker[] = [];
  private orbitVisualizations: OrbitVisualization[] = [];
  private satelliteVisualizations: SatelliteVisualization[] = [];

  // Rocket
  private rocketGroup?: THREE.Group;
  private rocketParts?: RocketParts;
  private exhaustSystem?: ParticleSystem;
  private smokeSystem?: ParticleSystem;
  private stage2ExhaustSystem?: ParticleSystem;
  private explosionSystem?: ParticleSystem;

  private launchSitePosition = new THREE.Vector3();
  private rocketUpVector = new THREE.Vector3();

  // Trajectory visualization
  private plannedTrajectoryLine?: THREE.Line;
  private actualTrajectoryLine?: THREE.Line;
  private deviationConeMesh?: THREE.Mesh;
  private trajectoryPoints: THREE.Vector3[] = [];
  private originalCameraPos = new THREE.Vector3();
  private originalControlsTarget = new THREE.Vector3();

  // Moon Landing System
  private moonLandingSystem?: MoonLandingSystem;
  private moonTLIStartPos?: THREE.Vector3;  // Captured position when TLI starts
  private moonTLIStartQuat?: THREE.Quaternion;  // Captured rotation when TLI starts

  // PiP System
  public pipSystem?: PiPSystem;
  private pipRenderers: Map<string, THREE.WebGLRenderer> = new Map();
  pipWindows = signal<PiPWindow[]>([]);
  pipFullscreenPeek = signal<string | null>(null);

  private animationId?: number;
  private launchAnimationId?: number;
  private stage1FallingAnimationId?: number;
  private countdownIntervalId?: ReturnType<typeof setInterval>;
  private lastMissionId?: number;

  private readonly EARTH_RADIUS = 1;

  @Input() set activeMission(mission: any) {
    if (mission?.secondsRemaining !== undefined) {
      if (this.lastMissionId !== mission.missionId) {
        this.lastMissionId = mission.missionId;
        this.currentMission.set({ ...mission });
        this.startLocalCountdown();
      }
      const secs = this.currentMission()?.secondsRemaining ?? mission.secondsRemaining;
      this.showLaunchButton.set(secs <= 120 && secs > -300);
    } else {
      this.currentMission.set(null);
      this.showLaunchButton.set(false);
      this.stopLocalCountdown();
    }
  }

  private startLocalCountdown(): void {
    this.stopLocalCountdown();
    this.countdownIntervalId = setInterval(() => {
      const current = this.currentMission();
      if (current) {
        this.ngZone.run(() => {
          this.currentMission.set({ ...current, secondsRemaining: current.secondsRemaining - 1 });
        });
      }
    }, 1000);
  }

  private stopLocalCountdown(): void {
    if (this.countdownIntervalId) {
      clearInterval(this.countdownIntervalId);
      this.countdownIntervalId = undefined;
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey() {
    if (this.isImmersiveMode()) this.exitImmersiveLaunchMode();
  }

  @HostListener('window:mousemove', ['$event'])
  onWindowMouseMove(event: MouseEvent) {
    if (this.pipSystem?.isDragging()) {
      this.pipSystem.handleMouseMove(event.clientX, event.clientY);
    }
  }

  @HostListener('window:mouseup')
  onWindowMouseUp() {
    if (this.pipSystem?.isDragging()) {
      this.pipSystem.handleMouseUp('');
    }
  }

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.initScene();
      this.loadAssets();
    });
  }

  ngOnDestroy(): void {
    this.stopLocalCountdown();
    if (this.animationId) cancelAnimationFrame(this.animationId);
    if (this.launchAnimationId) cancelAnimationFrame(this.launchAnimationId);

    // Cleanup PiP system
    this.pipSystem?.dispose();
    this.pipRenderers.forEach(renderer => renderer.dispose());
    this.pipRenderers.clear();

    this.controls?.dispose();
    this.renderer?.dispose();
  }

  private initScene(): void {
    const container = this.canvasRef.nativeElement;
    const { clientWidth: w, clientHeight: h } = container;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000008);

    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.0001, 1000);
    this.camera.position.set(0, 0.8, 2.5);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      stencil: false
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.4;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 1.15;
    this.controls.maxDistance = 20;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.25;

    this.setupLighting();
    this.createStarfield();

    this.earth = new THREE.Group();
    this.scene.add(this.earth);

    // Add click listener for satellites/orbits (with drag detection)
    this.renderer.domElement.addEventListener('mousedown', () => {
      this.mouseDownTime = Date.now();
      this.isDragging = false;
    });
    this.renderer.domElement.addEventListener('mousemove', () => {
      if (Date.now() - this.mouseDownTime > 150) {
        this.isDragging = true;
      }
    });
    this.renderer.domElement.addEventListener('click', (e) => this.onCanvasClick(e));

    window.addEventListener('resize', () => this.onResize());
  }

  private setupLighting(): void {
    this.scene.add(new THREE.AmbientLight(0x404050, 0.5));

    const sun = new THREE.DirectionalLight(0xffffff, 2.8);
    sun.position.set(5, 3, 5);
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x4488ff, 0.5);
    rim.position.set(-5, 0, -5);
    this.scene.add(rim);

    this.scene.add(new THREE.HemisphereLight(0x87ceeb, 0x362312, 0.35));
  }

  private createStarfield(): void {
    const vertices = [];
    const colors = [];

    for (let i = 0; i < 25000; i++) {
      const r = 80 + Math.random() * 120;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      vertices.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );

      const temp = 0.8 + Math.random() * 0.4;
      colors.push(temp, temp, temp + Math.random() * 0.1);
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.12,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.9
    });

    this.scene.add(new THREE.Points(geom, mat));
  }

  private loadAssets(): void {
    this.loadingProgress.set(5);
    this.loadingText.set('Loading Earth textures...');

    // High quality Earth textures
    // Earth Surface - using 2K (reliable source)
    const earthSurfaceUrl = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg';
    // Normal Map - Earth bump for terrain (converted from bump map)
    const earthNormalUrl = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_normal_2048.jpg';
    // Specular Map - Ocean reflections
    const earthSpecularUrl = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_specular_2048.jpg';
    // Clouds - 1K
    const earthCloudsUrl = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_clouds_1024.png';

    // Fallback URLs (in case main source fails)
    const fallbackSurfaceUrl = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg';
    const fallbackCloudsUrl = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_clouds_1024.png';

    let loadedCount = 0;
    const totalTextures = 4;
    let earthTexture: THREE.Texture;
    let normalTexture: THREE.Texture | null = null;
    let specularTexture: THREE.Texture | null = null;
    let cloudsTexture: THREE.Texture;

    const checkAllLoaded = () => {
      loadedCount++;
      this.loadingProgress.set(Math.floor((loadedCount / totalTextures) * 80) + 10);

      if (loadedCount >= totalTextures) {
        this.loadingText.set('Building planet...');
        this.createEarthEnhanced(earthTexture, normalTexture, specularTexture, null);
        this.createClouds(cloudsTexture);
        this.loadingProgress.set(100);
        this.loadingText.set('Systems online');
        setTimeout(() => this.finishLoading(), 500);
      }
    };

    // Load Earth Surface (4K)
    this.loadingText.set('Loading Earth surface (4K)...');
    this.textureLoader.load(
      earthSurfaceUrl,
      (texture) => {
        earthTexture = texture;
        texture.colorSpace = THREE.SRGBColorSpace;
        checkAllLoaded();
      },
      undefined,
      () => {
        // Fallback
        this.textureLoader.load(fallbackSurfaceUrl, (tex) => {
          earthTexture = tex;
          tex.colorSpace = THREE.SRGBColorSpace;
          checkAllLoaded();
        });
      }
    );

    // Load Normal Map (4K)
    this.loadingText.set('Loading terrain detail...');
    this.textureLoader.load(
      earthNormalUrl,
      (texture) => {
        normalTexture = texture;
        checkAllLoaded();
      },
      undefined,
      () => { normalTexture = null; checkAllLoaded(); }
    );

    // Load Specular Map (1K)
    this.loadingText.set('Loading ocean reflections...');
    this.textureLoader.load(
      earthSpecularUrl,
      (texture) => {
        specularTexture = texture;
        checkAllLoaded();
      },
      undefined,
      () => { specularTexture = null; checkAllLoaded(); }
    );

    // Load Clouds (2K)
    this.loadingText.set('Loading clouds (2K)...');
    this.textureLoader.load(
      earthCloudsUrl,
      (texture) => {
        cloudsTexture = texture;
        checkAllLoaded();
      },
      undefined,
      () => {
        // Fallback
        this.textureLoader.load(fallbackCloudsUrl, (tex) => {
          cloudsTexture = tex;
          checkAllLoaded();
        });
      }
    );
  }

  private createEarth(texture: THREE.Texture): void {
    // Legacy method - calls enhanced version
    this.createEarthEnhanced(texture, null, null, null);
  }

  private createEarthEnhanced(
    surfaceTexture: THREE.Texture,
    normalTexture: THREE.Texture | null,
    specularTexture: THREE.Texture | null,
    nightTexture: THREE.Texture | null
  ): void {
    // Higher poly count for better detail with 4K textures
    const geom = new THREE.SphereGeometry(this.EARTH_RADIUS, 256, 256);

    const matOptions: THREE.MeshPhongMaterialParameters = {
      map: surfaceTexture,
      bumpScale: 0.008,
      specular: new THREE.Color(0x333333),
      shininess: 25
    };

    // Add normal map if loaded (4K terrain detail)
    if (normalTexture) {
      matOptions.normalMap = normalTexture;
      matOptions.normalScale = new THREE.Vector2(0.8, 0.8);
    }

    // Add specular map if loaded (1K ocean reflections)
    if (specularTexture) {
      matOptions.specularMap = specularTexture;
      matOptions.shininess = 35; // More shine with specular map
    }

    const mat = new THREE.MeshPhongMaterial(matOptions);
    const earthMesh = new THREE.Mesh(geom, mat);
    earthMesh.name = 'earthSurface';
    this.earth.add(earthMesh);

    // Subtle atmosphere glow - NO BLUR/FOG
    const atmosGeom = new THREE.SphereGeometry(this.EARTH_RADIUS * 1.015, 64, 64);
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.65 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
          vec3 atmosphere = vec3(0.3, 0.6, 1.0) * intensity * 1.2;
          gl_FragColor = vec4(atmosphere, intensity * 0.4);
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false
    });

    this.earth.add(new THREE.Mesh(atmosGeom, atmosMat));
  }

  private createClouds(texture: THREE.Texture): void {
    const geom = new THREE.SphereGeometry(this.EARTH_RADIUS * 1.005, 64, 64);
    const mat = new THREE.MeshPhongMaterial({
      map: texture,
      transparent: true,
      opacity: 0.25,
      depthWrite: false
    });

    const clouds = new THREE.Mesh(geom, mat);
    clouds.name = 'clouds';
    this.earth.add(clouds);
  }

  private finishLoading(): void {
    this.isInitialized = true;
    this.updateSiteMarkers();
    this.updateOrbitVisualization();

    // Initialize Moon Landing System (from separate file)
    this.moonLandingSystem = new MoonLandingSystem(this.scene, {
      earthRadius: this.EARTH_RADIUS
    });
    this.moonLandingSystem.initialize();

    // Initialize PiP System
    this.pipSystem = new PiPSystem(this.scene, this.camera, {
      containerWidth: window.innerWidth,
      containerHeight: window.innerHeight,
      pipWidth: 320,
      pipHeight: 180
    });

    // Set up PiP callbacks
    this.pipSystem.onWindowsChanged = (windows) => {
      this.ngZone.run(() => this.pipWindows.set([...windows]));
    };

    this.pipSystem.onSwapRequested = (windowId) => {
      this.swapMainWithPip(windowId);
    };

    this.pipSystem.onFullscreenPeek = (windowId, active) => {
      this.ngZone.run(() => this.pipFullscreenPeek.set(active ? windowId : null));
    };

    this.animate();
    this.ngZone.run(() => this.loading.set(false));
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ORBITS AND SATELLITES
  // ═══════════════════════════════════════════════════════════════════════════
  private updateOrbitVisualization(): void {
    // Clear existing
    this.orbitVisualizations.forEach(ov => {
      this.scene.remove(ov.ring);
      ov.satellites.forEach(s => this.scene.remove(s));
    });
    this.orbitVisualizations = [];
    this.satelliteVisualizations = [];

    // Create orbit rings for each orbit type
    const orbitTypes: OrbitType[] = ['LEO', 'SSO', 'MEO', 'GTO', 'GEO'];
    orbitTypes.forEach(type => {
      const config = ORBIT_CONFIGS[type];
      const orbitVis = this.createOrbitRing(config);
      this.orbitVisualizations.push(orbitVis);
    });

    // Add satellites to their orbits
    this.satellites().forEach((sat, index) => {
      const orbitType = sat.orbitType || 'LEO';
      const orbitVis = this.orbitVisualizations.find(ov => ov.type === orbitType);
      if (orbitVis) {
        const satMesh = this.createSatelliteMesh(sat, orbitVis);
        this.scene.add(satMesh);
        orbitVis.satellites.push(satMesh);

        this.satelliteVisualizations.push({
          satellite: sat,
          mesh: satMesh,
          orbit: orbitVis,
          angle: (index / this.satellites().length) * Math.PI * 2,
          speed: 0.0003 + Math.random() * 0.0002
        });
      }
    });
  }

  private createOrbitRing(config: typeof ORBIT_CONFIGS[OrbitType]): OrbitVisualization {
    // Visual radius - spread orbits for visibility (not to scale)
    const orbitRadiusMap: Record<string, number> = {
      'LEO': 1.18,
      'SSO': 1.30,
      'MEO': 1.50,
      'GTO': 1.72,
      'GEO': 1.95,
      'HEO': 2.10
    };
    const scaledRadius = orbitRadiusMap[config.type] || 1.4;
    const points = [];
    const segments = 128;

    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      points.push(new THREE.Vector3(
        Math.cos(angle) * scaledRadius,
        0,
        Math.sin(angle) * scaledRadius
      ));
    }

    const geom = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({
      color: config.color,
      transparent: true,
      opacity: 0.6,
      linewidth: 2
    });

    const ring = new THREE.Line(geom, mat);
    ring.rotation.x = THREE.MathUtils.degToRad(config.inclination);
    ring.userData = { orbitType: config.type, config, scaledRadius };

    this.scene.add(ring);

    return {
      type: config.type,
      ring,
      satellites: [],
      visible: true
    };
  }

  private createSatelliteMesh(sat: Satellite, orbit: OrbitVisualization): THREE.Group {
    const group = new THREE.Group();
    const config = ORBIT_CONFIGS[orbit.type];

    // Satellite body
    const bodyGeom = new THREE.BoxGeometry(0.015, 0.01, 0.015);
    const bodyMat = new THREE.MeshPhongMaterial({
      color: 0xcccccc,
      emissive: config.color,
      emissiveIntensity: 0.3
    });
    const body = new THREE.Mesh(bodyGeom, bodyMat);
    group.add(body);

    // Solar panels
    [-1, 1].forEach(dir => {
      const panelGeom = new THREE.BoxGeometry(0.025, 0.001, 0.01);
      const panelMat = new THREE.MeshPhongMaterial({
        color: 0x1a237e,
        emissive: 0x0066ff,
        emissiveIntensity: 0.1
      });
      const panel = new THREE.Mesh(panelGeom, panelMat);
      panel.position.x = dir * 0.02;
      group.add(panel);
    });

    // Glow point
    const glowGeom = new THREE.SphereGeometry(0.005, 8, 8);
    const glowMat = new THREE.MeshBasicMaterial({
      color: config.color,
      transparent: true,
      opacity: 0.8
    });
    const glow = new THREE.Mesh(glowGeom, glowMat);
    group.add(glow);

    group.userData = { satellite: sat, orbitType: orbit.type };

    return group;
  }

  private onCanvasClick(event: MouseEvent): void {
    if (this.isImmersiveMode()) return;

    // Ignore if user was dragging the globe
    if (this.isDragging) {
      this.isDragging = false;
      return;
    }

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    // Check site markers first
    const siteGroups = this.siteMarkers.map(sm => sm.group);
    const siteIntersects = this.raycaster.intersectObjects(siteGroups, true);

    if (siteIntersects.length > 0) {
      const clickedMarker = this.siteMarkers.find(m =>
        m.group === siteIntersects[0].object ||
        m.group.children.some(child => child === siteIntersects[0].object || (child as THREE.Group).children?.includes(siteIntersects[0].object))
      );
      if (clickedMarker) {
        this.ngZone.run(() => {
          this.selectedSite.set(clickedMarker.site);
          this.selectedSatelliteInfo.set(null);
          this.selectedOrbitInfo.set(null);
          this.selectedOrbit.set(null);
        });
        // Emit outside change detection
        setTimeout(() => this.siteSelected.emit(clickedMarker.site), 0);

        // Zoom to site
        this.zoomToSite(clickedMarker.site);
        return;
      }
    }

    // Check satellites
    const satMeshes = this.satelliteVisualizations.map(sv => sv.mesh);
    const satIntersects = this.raycaster.intersectObjects(satMeshes, true);

    if (satIntersects.length > 0) {
      let obj = satIntersects[0].object;
      while (obj.parent && !obj.userData['satellite']) {
        obj = obj.parent as THREE.Object3D;
      }
      if (obj.userData['satellite']) {
        this.ngZone.run(() => {
          this.selectedSatelliteInfo.set(obj.userData['satellite']);
          this.selectedOrbitInfo.set(null);
          this.selectedOrbit.set(null);
          this.selectedSite.set(null);
        });
        return;
      }
    }

    // DON'T auto-select orbits on click - only via legend
    // Clear selection if clicking elsewhere
    this.ngZone.run(() => {
      this.selectedSatelliteInfo.set(null);
      this.selectedOrbitInfo.set(null);
      this.selectedOrbit.set(null);
      this.selectedSite.set(null);
    });
  }

  clearSatelliteSelection(): void {
    this.selectedSatelliteInfo.set(null);
  }

  clearOrbitSelection(): void {
    this.selectedOrbitInfo.set(null);
    this.selectedOrbit.set(null);
  }

  clearSiteSelection(): void {
    this.selectedSite.set(null);
    setTimeout(() => this.siteSelected.emit(null), 0);
  }

  zoomToSite(site: LaunchSiteGlobeData): void {
    const lat = THREE.MathUtils.degToRad(site.latitude);
    const lng = THREE.MathUtils.degToRad(-site.longitude);

    // Calculate site position on globe
    const sitePos = new THREE.Vector3(
      this.EARTH_RADIUS * Math.cos(lat) * Math.cos(lng),
      this.EARTH_RADIUS * Math.sin(lat),
      this.EARTH_RADIUS * Math.cos(lat) * Math.sin(lng)
    );

    // Camera position: offset from site looking at it
    const up = sitePos.clone().normalize();
    const right = new THREE.Vector3().crossVectors(up, new THREE.Vector3(0, 1, 0)).normalize();
    if (right.length() < 0.1) {
      right.crossVectors(up, new THREE.Vector3(1, 0, 0)).normalize();
    }

    const cameraPos = sitePos.clone()
      .addScaledVector(up, 0.5)        // Above the site
      .addScaledVector(right, 0.35);   // Slightly to the side

    // Kill any existing camera animations
    gsap.killTweensOf(this.camera.position);
    gsap.killTweensOf(this.controls.target);

    // Stop auto-rotate and DISABLE controls during zoom animation
    this.controls.autoRotate = false;
    this.isZoomingToSite = true;

    // Set target immediately so controls knows where we're going
    const targetCopy = { x: this.controls.target.x, y: this.controls.target.y, z: this.controls.target.z };

    // Animate camera position
    gsap.to(this.camera.position, {
      x: cameraPos.x,
      y: cameraPos.y,
      z: cameraPos.z,
      duration: 2,
      ease: 'power3.inOut'
    });

    // Animate controls target (what camera looks at)
    gsap.to(targetCopy, {
      x: sitePos.x,
      y: sitePos.y,
      z: sitePos.z,
      duration: 2,
      ease: 'power3.inOut',
      onUpdate: () => {
        // Manually set target without calling controls.update()
        this.controls.target.set(targetCopy.x, targetCopy.y, targetCopy.z);
        this.camera.lookAt(targetCopy.x, targetCopy.y, targetCopy.z);
      },
      onComplete: () => {
        // Re-enable controls after animation completes
        this.isZoomingToSite = false;
        this.controls.update();
      }
    });
  }

  focusOrbit(type: OrbitType): void {
    if (this.selectedOrbit() === type) {
      // Deselect if clicking same orbit
      this.selectedOrbit.set(null);
      this.selectedOrbitInfo.set(null);
    } else {
      this.selectedOrbit.set(type);
      this.selectedOrbitInfo.set(ORBIT_CONFIGS[type]);
    }
  }

  toggleLegend(): void {
    this.legendMinimized.update(v => !v);
  }

  getOrbitColor(orbitType?: OrbitType): string {
    if (!orbitType) return '#00ff88';
    const config = ORBIT_CONFIGS[orbitType];
    return '#' + config.color.toString(16).padStart(6, '0');
  }

  private animate(): void {
    this.animationId = requestAnimationFrame(() => this.animate());

    const delta = this.clock.getDelta();
    const time = this.clock.getElapsedTime();

    // Rotate clouds
    const clouds = this.earth.getObjectByName('clouds');
    if (clouds) clouds.rotation.y += 0.00008;

    // Only update controls if not doing a cinematic zoom
    if (!this.isZoomingToSite) {
      this.controls.update();
    }

    // Animate markers
    this.siteMarkers.forEach(m => {
      if (m.pulse) {
        const s = 1 + Math.sin(time * 3 + m.site.id * 0.5) * 0.5;
        m.pulse.scale.setScalar(s);
        (m.pulse.material as THREE.MeshBasicMaterial).opacity = 0.8 - Math.sin(time * 3 + m.site.id * 0.5) * 0.4;
      }
      if (m.outerPulse) {
        const s2 = 1 + Math.sin(time * 2 + m.site.id) * 0.3;
        m.outerPulse.scale.setScalar(s2 * 1.5);
        (m.outerPulse.material as THREE.MeshBasicMaterial).opacity = 0.3 - Math.sin(time * 2 + m.site.id) * 0.2;
      }
    });

    // Animate satellites orbiting
    this.satelliteVisualizations.forEach(sv => {
      if (!this.showOrbits()) {
        sv.mesh.visible = false;
        return;
      }
      sv.mesh.visible = true;
      sv.angle += sv.speed;

      // Use same visual radius as orbit ring
      const orbitRadiusMap: Record<string, number> = {
        'LEO': 1.18,
        'SSO': 1.30,
        'MEO': 1.50,
        'GTO': 1.72,
        'GEO': 1.95,
        'HEO': 2.10
      };
      const config = ORBIT_CONFIGS[sv.orbit.type];
      const scaledRadius = orbitRadiusMap[sv.orbit.type] || 1.4;
      const inclRad = THREE.MathUtils.degToRad(config.inclination);

      const x = Math.cos(sv.angle) * scaledRadius;
      const z = Math.sin(sv.angle) * scaledRadius;

      sv.mesh.position.set(
        x,
        z * Math.sin(inclRad),
        z * Math.cos(inclRad)
      );

      sv.mesh.lookAt(0, 0, 0);
    });

    // Show/hide orbit rings
    this.orbitVisualizations.forEach(ov => {
      ov.ring.visible = this.showOrbits();
    });

    // Update and render PiP windows (only in immersive mode)
    if (this.isImmersiveMode() && this.pipSystem) {
      this.updatePipContext();
      this.pipSystem.update();
      this.renderPipWindows();
    }

    // Apply camera shake (only affects camera, not rocket)
    this.applyCameraShake();

    this.renderer.render(this.scene, this.camera);
  }

  private onResize(): void {
    const w = this.isImmersiveMode() ? window.innerWidth : this.canvasRef?.nativeElement?.clientWidth || 800;
    const h = this.isImmersiveMode() ? window.innerHeight : this.canvasRef?.nativeElement?.clientHeight || 600;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);

    // Update PiP system container size
    this.pipSystem?.updateConfig({
      containerWidth: w,
      containerHeight: h
    });
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SITE MARKERS
  // ═══════════════════════════════════════════════════════════════════════════
  private updateSiteMarkers(): void {
    this.siteMarkers.forEach(m => {
      this.earth.remove(m.group);
      if (m.label) this.earth.remove(m.label);
      if (m.infrastructure) this.earth.remove(m.infrastructure);
    });
    this.siteMarkers = [];

    this.sites().forEach(site => {
      const marker = this.createSiteMarker(site);
      this.siteMarkers.push(marker);
    });
  }

  private createSiteMarker(site: LaunchSiteGlobeData): SiteMarker {
    const group = new THREE.Group();

    const lat = THREE.MathUtils.degToRad(site.latitude);
    const lng = THREE.MathUtils.degToRad(-site.longitude);
    const pos = new THREE.Vector3(
      this.EARTH_RADIUS * Math.cos(lat) * Math.cos(lng),
      this.EARTH_RADIUS * Math.sin(lat),
      this.EARTH_RADIUS * Math.cos(lat) * Math.sin(lng)
    );

    const color = site.status === 'OPERATIONAL' ? 0x00ff88 : 0xffaa00;

    const dotGeom = new THREE.SphereGeometry(0.008, 16, 16);
    const dotMat = new THREE.MeshBasicMaterial({ color });
    const dot = new THREE.Mesh(dotGeom, dotMat);
    group.add(dot);

    const pulseGeom = new THREE.RingGeometry(0.012, 0.018, 32);
    const pulseMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, side: THREE.DoubleSide });
    const pulse = new THREE.Mesh(pulseGeom, pulseMat);
    pulse.lookAt(0, 0, 0);
    group.add(pulse);

    const outerGeom = new THREE.RingGeometry(0.022, 0.026, 32);
    const outerMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, side: THREE.DoubleSide });
    const outerPulse = new THREE.Mesh(outerGeom, outerMat);
    outerPulse.lookAt(0, 0, 0);
    group.add(outerPulse);

    const beamGeom = new THREE.CylinderGeometry(0.003, 0.008, 0.1, 8);
    const beamMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.15 });
    const beam = new THREE.Mesh(beamGeom, beamMat);
    beam.position.y = 0.05;
    group.add(beam);

    group.position.copy(pos);
    group.lookAt(0, 0, 0);
    group.rotateX(Math.PI / 2);
    this.earth.add(group);

    const label = this.createLabel(site.code, color);
    label.position.copy(pos).multiplyScalar(1.05);
    label.visible = this.showLabels();
    this.earth.add(label);

    const infrastructure = this.createInfrastructure(pos);
    this.earth.add(infrastructure);

    return { site, group, dot, pulse, outerPulse, label, infrastructure, beam };
  }

  private createLabel(text: string, color: number): THREE.Sprite {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    canvas.width = 256;
    canvas.height = 64;

    ctx.shadowColor = '#' + color.toString(16).padStart(6, '0');
    ctx.shadowBlur = 15;

    ctx.font = 'bold 32px Arial';
    ctx.fillStyle = '#' + color.toString(16).padStart(6, '0');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 32);

    const texture = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.95 });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(0.1, 0.025, 1);
    return sprite;
  }

  private createInfrastructure(pos: THREE.Vector3): THREE.Group {
    const infra = new THREE.Group();
    const up = pos.clone().normalize();

    const towerGeom = new THREE.BoxGeometry(0.002, 0.02, 0.002);
    const towerMat = new THREE.MeshPhongMaterial({ color: 0x777777 });
    const tower = new THREE.Mesh(towerGeom, towerMat);
    tower.position.copy(pos).addScaledVector(up, 0.01);
    infra.add(tower);

    const bldgGeom = new THREE.BoxGeometry(0.006, 0.004, 0.004);
    const bldgMat = new THREE.MeshPhongMaterial({ color: 0x555555 });
    const bldg = new THREE.Mesh(bldgGeom, bldgMat);
    const offset = new THREE.Vector3(0.012, 0, 0).applyAxisAngle(up, Math.random() * Math.PI * 2);
    bldg.position.copy(pos).add(offset).addScaledVector(up, 0.002);
    infra.add(bldg);

    return infra;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // PUBLIC CONTROLS
  // ═══════════════════════════════════════════════════════════════════════════
  toggleAutoRotate(): void {
    this.autoRotate.update(v => !v);
    this.controls.autoRotate = this.autoRotate();
  }

  resetView(): void {
    gsap.to(this.camera.position, { x: 0, y: 0.8, z: 2.5, duration: 1.5, ease: 'power3.inOut' });
    gsap.to(this.controls.target, { x: 0, y: 0, z: 0, duration: 1.5, ease: 'power3.inOut' });
  }

  toggleOrbits(): void {
    this.showOrbits.update(v => !v);
  }

  toggleLabels(): void {
    this.showLabels.update(v => !v);
    this.siteMarkers.forEach(m => { if (m.label) m.label.visible = this.showLabels(); });
  }

  formatCountdown(seconds: number): string {
    const sign = seconds < 0 ? '+' : '-';
    const abs = Math.abs(Math.floor(seconds));
    const m = Math.floor(abs / 60);
    const s = abs % 60;
    return `${sign}${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  formatCountdownDigits(): string {
    const secs = this.currentMission()?.secondsRemaining ?? 0;
    const abs = Math.abs(Math.floor(secs));
    const m = Math.floor(abs / 60);
    const s = abs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  formatMET(): string {
    const t = this.missionTime();
    if (t <= 0) return '00:00:00';
    const h = Math.floor(t / 3600);
    const m = Math.floor((t % 3600) / 60);
    const s = Math.floor(t % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  getCountdownColorClass(): string {
    const T = this.currentMission()?.secondsRemaining ?? 0;
    if (T <= 0) return 'green';
    if (T <= 10) return 'red';
    if (T <= 30) return 'orange';
    return 'cyan';
  }

  getPhaseDisplayText(): string {
    const texts: Record<LaunchPhase, string> = {
      PRE_LAUNCH: '🚀 STANDING BY',
      COUNTDOWN: '🚀 COUNTDOWN',
      IGNITION: '🔥 IGNITION',
      LIFTOFF: '🔥 LIFTOFF',
      ASCENT: '⬆️ ASCENT',
      MAX_Q: '⚠️ MAX-Q',
      MECO: '🔧 MECO',
      STAGE_SEP: '🔧 SEPARATION',
      SES1: '🔥 SES-1',
      FAIRING_SEP: '🛡️ FAIRING SEP',
      COAST: '🌌 COAST',
      SES2: '🔥 SES-2 RELIGHT',
      SECO: '🔧 SECO',
      DEPLOY: '🛰️ DEPLOYMENT',
      SUCCESS: '✓ SUCCESS',
      FAILURE: '✕ FAILURE',
      SCRUBBED: '🚫 SCRUBBED',
      // Moon Landing Phases
      TLI: '🌙 TRANS-LUNAR INJECTION',
      MOON_COAST: '🌌 LUNAR TRANSIT',
      LOI: '🌙 LUNAR ORBIT INSERTION',
      DEORBIT: '⬇️ DEORBIT BURN',
      POWERED_DESCENT: '🔥 POWERED DESCENT',
      BELLY_FLOP: '🚀 FLIP MANEUVER',
      TERMINAL: '⚠️ TERMINAL DESCENT',
      HOVER: '🎯 HOVER',
      TOUCHDOWN: '🌙 TOUCHDOWN',
      LANDED: '✓ LANDED ON THE MOON'
    };
    return texts[this.launchPhase()] || 'MISSION';
  }

  hideCountdown(): boolean {
    return ['SUCCESS', 'FAILURE', 'SCRUBBED', 'LANDED'].includes(this.launchPhase());
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 📹 PiP (Picture-in-Picture) Methods
  // ═══════════════════════════════════════════════════════════════════════════

  getPipLayout(pip: PiPWindow): { x: number; y: number; width: number; height: number } {
    return this.pipSystem?.getWindowLayout(pip) || { x: 16, y: 16, width: 320, height: 180 };
  }

  onPipClick(pipId: string): void {
    this.pipSystem?.handleClick(pipId);
  }

  onPipDoubleClick(pipId: string): void {
    this.pipSystem?.handleDoubleClick(pipId);
  }

  onPipMouseDown(event: MouseEvent, pipId: string): void {
    event.preventDefault();
    event.stopPropagation();
    this.pipSystem?.handleMouseDown(pipId, event.clientX, event.clientY);
  }

  onPipMouseMove(event: MouseEvent): void {
    this.pipSystem?.handleMouseMove(event.clientX, event.clientY);
  }

  onPipGlobalMouseUp(): void {
    if (this.pipSystem?.isDragging()) {
      this.pipSystem.handleMouseUp('');
    }
  }

  onPipMouseUp(pipId: string): void {
    this.pipSystem?.handleMouseUp(pipId);
  }

  onPipClose(event: Event, pipId: string): void {
    event.stopPropagation();
    this.pipSystem?.dismissWindow(pipId);
  }

  private swapMainWithPip(pipId: string): void {
    // Swap main camera view with PiP camera
    const pip = this.pipSystem?.getWindowById(pipId);
    if (!pip) return;

    // Store current main camera state
    const mainPos = this.camera.position.clone();
    const mainTarget = this.controls.target.clone();

    // Get PiP camera state
    const pipPos = pip.camera.position.clone();
    const pipTarget = pip.config.getTarget(this.pipSystem!.context);

    // Animate main camera to PiP view
    gsap.to(this.camera.position, {
      x: pipPos.x,
      y: pipPos.y,
      z: pipPos.z,
      duration: 0.5,
      ease: 'power2.inOut'
    });

    gsap.to(this.controls.target, {
      x: pipTarget.x,
      y: pipTarget.y,
      z: pipTarget.z,
      duration: 0.5,
      ease: 'power2.inOut'
    });

    // Update PiP to show old main view
    pip.camera.position.copy(mainPos);
    pip.camera.lookAt(mainTarget);
  }

  private updatePipContext(): void {
    if (!this.pipSystem) return;

    const context: Partial<PiPContext> = {
      rocketPosition: this.rocketGroup?.position.clone() || new THREE.Vector3(),
      rocketUpVector: this.rocketUpVector.clone(),
      launchSitePosition: this.launchSitePosition.clone(),
      earthCenter: new THREE.Vector3(0, 0, 0)
    };

    // Add moon context if in MOON scenario
    if (this.selectedScenario() === 'MOON' && this.moonLandingSystem) {
      context.moonPosition = this.moonLandingSystem.getMoonPosition();
      // Use actual rocket position as lander position (not separate starshipLander)
      context.landerPosition = this.rocketGroup?.position.clone() || new THREE.Vector3();
    }

    // Add stage1 position if separated
    if (this.rocketParts?.stage1 && this.rocketParts.stage1.parent === this.scene) {
      context.stage1Position = this.rocketParts.stage1.position.clone();
    }

    this.pipSystem.updateContext(context);
  }

  private renderPipWindows(): void {
    if (!this.pipSystem) return;

    const windows = this.pipSystem.getActiveWindows();

    windows.forEach(pip => {
      // Find the canvas element for this PiP
      const canvas = document.querySelector(`canvas[data-pip-id="${pip.id}"]`) as HTMLCanvasElement;
      if (!canvas) return;

      // Get or create renderer for this PiP
      let renderer = this.pipRenderers.get(pip.id);
      if (!renderer) {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.pipRenderers.set(pip.id, renderer);
      }

      // Update renderer size
      const layout = this.getPipLayout(pip);
      renderer.setSize(layout.width, layout.height - 30); // Subtract header height

      // Render the scene from this PiP's camera
      renderer.render(this.scene, pip.camera);
    });

    // Clean up renderers for removed windows
    const activeIds = new Set(windows.map(w => w.id));
    this.pipRenderers.forEach((renderer, id) => {
      if (!activeIds.has(id)) {
        renderer.dispose();
        this.pipRenderers.delete(id);
      }
    });
  }

  getCameraDisplayName(): string {
    const names: Record<CameraMode, string> = {
      LAUNCH_PAD: 'LAUNCH PAD CAM',
      TRACKING_WIDE: 'TRACKING WIDE',
      TRACKING_CLOSE: 'TRACKING CLOSE',
      ONBOARD: 'ONBOARD CAM',
      CHASE: 'CHASE CAM',
      CINEMATIC: 'CINEMATIC'
    };
    return names[this.currentCamera()];
  }

  switchCamera(mode: CameraMode): void {
    this.currentCamera.set(mode);
  }

  // Toggle between AUTO (cinematic) and FREE (user controlled) camera modes
  toggleCameraMode(): void {
    const newMode = this.cameraTrackingMode() === 'AUTO' ? 'FREE' : 'AUTO';
    this.cameraTrackingMode.set(newMode);

    // Update controls based on mode
    if (newMode === 'FREE') {
      // FREE mode: full user control
      this.controls.enableRotate = true;
      this.controls.enablePan = true;
      this.controls.enableZoom = true;
      this.controls.rotateSpeed = 0.5;
      this.controls.panSpeed = 0.5;
      this.controls.minDistance = 0.01;
      this.controls.maxDistance = 2.0;
    } else {
      // AUTO mode: EXACT same as FDFG.txt - all controls disabled
      this.controls.enableRotate = false;
      this.controls.enablePan = false;
      this.controls.enableZoom = false;
    }
  }

  getActiveEngineCount(): number {
    if (this.telemetry().stage === 2) {
      return this.stage2EngineActive() ? 1 : 0;
    }
    return this.engineStatus().filter(e => e).length;
  }

  isPhaseCompleted(phaseId: string): boolean {
    // Standard mission order
    const standardOrder = ['COUNTDOWN', 'IGNITION', 'LIFTOFF', 'MAX_Q', 'MECO', 'STAGE_SEP', 'SES1', 'FAIRING_SEP', 'COAST', 'SES2', 'SECO', 'DEPLOY'];
    // Moon mission order
    const moonOrder = ['COUNTDOWN', 'IGNITION', 'LIFTOFF', 'MAX_Q', 'MECO', 'STAGE_SEP', 'TLI', 'MOON_COAST', 'LOI', 'DEORBIT', 'BELLY_FLOP', 'TERMINAL', 'HOVER', 'TOUCHDOWN', 'LANDED'];

    const order = this.selectedScenario() === 'MOON' ? moonOrder : standardOrder;
    const currentPhase = this.launchPhase();
    const currentIdx = order.indexOf(currentPhase);
    const phaseIdx = order.indexOf(phaseId);

    // If phase not in order, not completed
    if (phaseIdx === -1) return false;
    // If current phase not in order (like SUCCESS), check if we're past all phases
    if (currentIdx === -1) return ['SUCCESS', 'LANDED'].includes(currentPhase);

    return phaseIdx < currentIdx;
  }

  // === NEW ENHANCED FEATURE METHODS ===

  // Cinematic Camera Control
  setCinematicCamera(mode: CinematicCameraMode): void {
    this.cinematicCamera.set(mode);
    // Apply camera changes based on mode (does not touch existing camera settings)
    switch (mode) {
      case 'PAD_CAM':
        // Ground level pad view - uses existing launch pad camera
        break;
      case 'CHASE_CAM':
        // Chase behind rocket - handled in updateCameraTracking
        break;
      case 'TELEMETRY_CAM':
        // Show telemetry overlay prominently
        this.showTelemetryOverlay.set(true);
        break;
      case 'ORBITAL_CAM':
        // Earth-centric wide view
        break;
    }
  }

  // Go/No-Go Poll System
  isAllSystemsGo(): boolean {
    return this.subsystemChecks().every(sys => sys.status === 'GO');
  }

  startGoNoGoPoll(): void {
    this.ngZone.run(() => {
      this.showGoNoGoPoll.set(true);
      this.goNoGoComplete.set(false);
      // Reset all systems to PENDING
      this.subsystemChecks.set(this.subsystemChecks().map(s => ({ ...s, status: 'PENDING' as const })));
    });
    this.runGoNoGoSequence();
  }

  closeGoNoGoPoll(): void {
    this.ngZone.run(() => {
      this.showGoNoGoPoll.set(false);
    });
  }

  private runGoNoGoSequence(): void {
    const systems = this.subsystemChecks();
    let index = 0;

    const checkNext = () => {
      if (index >= systems.length) {
        // All systems checked
        this.ngZone.run(() => {
          this.goNoGoComplete.set(true);
        });
        // Auto-hide after 3 seconds if all GO
        if (this.isAllSystemsGo()) {
          setTimeout(() => {
            this.ngZone.run(() => this.showGoNoGoPoll.set(false));
          }, 3000);
        }
        return;
      }

      // Set current system to CHECKING
      this.ngZone.run(() => {
        const updated = [...this.subsystemChecks()];
        updated[index] = { ...updated[index], status: 'CHECKING' };
        this.subsystemChecks.set(updated);
      });

      // Simulate check time (300-800ms)
      setTimeout(() => {
        // Determine GO/NO-GO based on scenario
        let isGo = true;

        if (this.selectedScenario() === 'SCRUB') {
          // SCRUB scenario: Force NO-GO on the 4th system (RANGE) for dramatic effect
          isGo = index < 3; // First 3 systems GO, 4th is NO-GO
        } else if (this.selectedScenario() === 'FAILURE') {
          // FAILURE scenario: All GO (rocket fails later in flight)
          isGo = true;
        } else {
          // SUCCESS scenario: All GO
          isGo = true;
        }

        this.ngZone.run(() => {
          const updated = [...this.subsystemChecks()];
          updated[index] = {
            ...updated[index],
            status: isGo ? 'GO' : 'NO_GO',
            checkedAt: Date.now()
          };
          this.subsystemChecks.set(updated);

          // If NO-GO, stop the sequence and scrub mission
          if (!isGo) {
            this.noGoSystem.set(updated[index].name);
            this.goNoGoComplete.set(true);
            this.scrubMission(updated[index].name);
            return; // Stop checking further systems
          }
        });

        // Only continue if last check was GO
        if (this.subsystemChecks()[index].status === 'GO') {
          index++;
          setTimeout(checkNext, 200);
        }
      }, 300 + Math.random() * 500);
    };

    // Start checking after a brief delay
    setTimeout(checkNext, 500);
  }

  // Scrub mission when NO-GO received
  private scrubMission(systemName: string): void {
    // Stop the animation loop
    if (this.launchAnimationId) {
      cancelAnimationFrame(this.launchAnimationId);
      this.launchAnimationId = undefined;
    }

    // Stop local countdown - freeze the time
    this.stopLocalCountdown();

    // Set phase to SCRUBBED
    this.ngZone.run(() => {
      this.launchPhase.set('SCRUBBED');
      this.showLensFlare.set(false);
      this.engineStatus.set(Array(9).fill(false));
      this.telemetry.update(t => ({ ...t, throttle: 0 }));
    });

    // Hide exhaust/smoke
    if (this.exhaustSystem) this.exhaustSystem.points.visible = false;
    if (this.smokeSystem) this.smokeSystem.points.visible = false;
    if (this.rocketParts?.engineGlow) this.rocketParts.engineGlow.intensity = 0;

    // Emit scrubbed event to backend after short delay for UI
    setTimeout(() => {
      this.missionScrubbed.emit({
        missionId: this.currentMission()?.missionId,
        reason: `NO-GO from ${systemName}`
      });
    }, 2000);
  }

  // Phase Timeline Updates
  private updatePhaseTimeline(currentTime: number): void {
    const phases = this.phaseTimeline();
    const updatedPhases = phases.map(phase => {
      let status: 'pending' | 'active' | 'complete' | 'abort' = 'pending';

      if (currentTime >= phase.triggerTime + 5) {
        status = 'complete';
      } else if (currentTime >= phase.triggerTime - 2 && currentTime < phase.triggerTime + 5) {
        status = 'active';
      }

      return { ...phase, status };
    });

    this.ngZone.run(() => {
      this.phaseTimeline.set(updatedPhases);
    });
  }

  // Trajectory Visualization
  private initTrajectoryVisualization(): void {
    if (!this.scene) return;

    // Create planned trajectory (dotted line)
    const plannedPoints = this.generatePlannedTrajectory();
    const plannedGeom = new THREE.BufferGeometry().setFromPoints(plannedPoints);
    const plannedMat = new THREE.LineDashedMaterial({
      color: 0x8b5cf6,
      dashSize: 0.01,
      gapSize: 0.005,
      opacity: 0.6,
      transparent: true
    });
    this.plannedTrajectoryLine = new THREE.Line(plannedGeom, plannedMat);
    this.plannedTrajectoryLine.computeLineDistances();
    this.plannedTrajectoryLine.visible = false;
    this.scene.add(this.plannedTrajectoryLine);

    // Create actual trajectory (solid glowing line)
    const actualGeom = new THREE.BufferGeometry();
    const actualMat = new THREE.LineBasicMaterial({
      color: 0x10b981,
      linewidth: 2,
      opacity: 0.9,
      transparent: true
    });
    this.actualTrajectoryLine = new THREE.Line(actualGeom, actualMat);
    this.actualTrajectoryLine.visible = false;
    this.scene.add(this.actualTrajectoryLine);
  }

  private generatePlannedTrajectory(): THREE.Vector3[] {
    const points: THREE.Vector3[] = [];
    const startPos = this.launchSitePosition.clone();
    const upDir = this.rocketUpVector.clone();

    // MOON SCENARIO: Generate trajectory matching actual rocket path
    if (this.selectedScenario() === 'MOON' && this.moonLandingSystem) {
      const moonPos = this.moonLandingSystem.getMoonPosition();
      const moonRadius = 0.27;
      const toMoonDir = new THREE.Vector3().subVectors(moonPos, startPos).normalize();

      // Control points matching updateRocketPosition
      const P0 = startPos.clone();
      const P1 = P0.clone()
        .addScaledVector(upDir, 0.3)
        .addScaledVector(toMoonDir, 0.15);
      const P2 = new THREE.Vector3().lerpVectors(P0, moonPos, 0.5);
      P2.y += 0.5;
      P2.addScaledVector(toMoonDir, 0.2);
      const P3 = moonPos.clone().add(new THREE.Vector3(0, moonRadius + 0.1, 0));

      // Generate smooth curve with 150 points
      for (let i = 0; i <= 150; i++) {
        const progress = i / 150;
        let pos: THREE.Vector3;

        if (progress < 0.75) {
          // Transit phase - bezier curve
          const p = progress / 0.75;
          const mt = 1 - p;
          const mt2 = mt * mt;
          const mt3 = mt2 * mt;
          const p2 = p * p;
          const p3 = p2 * p;

          pos = new THREE.Vector3(
            mt3*P0.x + 3*mt2*p*P1.x + 3*mt*p2*P2.x + p3*P3.x,
            mt3*P0.y + 3*mt2*p*P1.y + 3*mt*p2*P2.y + p3*P3.y,
            mt3*P0.z + 3*mt2*p*P1.z + 3*mt*p2*P2.z + p3*P3.z
          );
        } else {
          // Descent phase - straight down to moon surface
          const p = (progress - 0.75) / 0.25;
          const startAlt = moonRadius + 0.1;
          const endAlt = moonRadius + 0.001;
          const altitude = startAlt + (endAlt - startAlt) * p;
          const lateralOffset = 0.02 * (1 - p);

          pos = new THREE.Vector3(
            moonPos.x + lateralOffset * (1 - p),
            moonPos.y + altitude,
            moonPos.z + lateralOffset * 0.5 * (1 - p)
          );
        }

        points.push(pos);
      }
    } else {
      // Standard LEO trajectory
      for (let t = 0; t <= 150; t += 2) {
        const altitude = this.calculatePlannedAltitude(t);
        const downrange = t * 0.0001;

        const pos = startPos.clone()
          .addScaledVector(upDir, altitude * 0.00001)
          .addScaledVector(new THREE.Vector3(1, 0, 0).cross(upDir).normalize(), downrange);

        points.push(pos);
      }
    }

    return points;
  }

  private calculatePlannedAltitude(time: number): number {
    // Simplified trajectory model
    if (time < 0) return 0;
    if (time < 60) return time * time * 0.5; // Acceleration phase
    return 1800 + (time - 60) * 40; // Linear climb
  }

  private updateActualTrajectory(): void {
    if (!this.rocketGroup || !this.actualTrajectoryLine) return;

    // Add current rocket position to trajectory
    this.trajectoryPoints.push(this.rocketGroup.position.clone());

    // Update line geometry
    if (this.trajectoryPoints.length > 1) {
      const geom = new THREE.BufferGeometry().setFromPoints(this.trajectoryPoints);
      this.actualTrajectoryLine.geometry.dispose();
      this.actualTrajectoryLine.geometry = geom;
      this.actualTrajectoryLine.visible = true;
    }

    // Calculate deviation from planned
    this.calculateTrajectoryDeviation();
  }

  private calculateTrajectoryDeviation(): void {
    // Simple deviation calculation based on current vs expected position
    const ft = this.missionTime();
    const expectedAlt = this.calculatePlannedAltitude(ft);
    const actualAlt = this.telemetry().altitude * 1000; // Convert km to m

    if (expectedAlt > 0) {
      const deviation = Math.abs((actualAlt - expectedAlt) / expectedAlt) * 100;
      this.ngZone.run(() => {
        this.trajectoryDeviation.set(Math.min(deviation, 100));
      });
    }
  }

  private showTrajectoryVisualization(): void {
    if (this.plannedTrajectoryLine) this.plannedTrajectoryLine.visible = true;
    if (this.actualTrajectoryLine) this.actualTrajectoryLine.visible = true;
  }

  private hideTrajectoryVisualization(): void {
    if (this.plannedTrajectoryLine) this.plannedTrajectoryLine.visible = false;
    if (this.actualTrajectoryLine) this.actualTrajectoryLine.visible = false;
    this.trajectoryPoints = [];
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // IMMERSIVE MODE
  // ═══════════════════════════════════════════════════════════════════════════
  enterImmersiveLaunchMode(): void {
    const mission = this.currentMission();
    if (!mission) return;

    this.originalCameraPos.copy(this.camera.position);
    this.originalControlsTarget.copy(this.controls.target);

    const site = this.sites().find(s => mission.padCode?.includes(s.code)) || this.sites()[0];
    if (site) {
      const lat = THREE.MathUtils.degToRad(site.latitude);
      const lng = THREE.MathUtils.degToRad(-site.longitude);
      this.launchSitePosition.set(
        this.EARTH_RADIUS * Math.cos(lat) * Math.cos(lng),
        this.EARTH_RADIUS * Math.sin(lat),
        this.EARTH_RADIUS * Math.cos(lat) * Math.sin(lng)
      );
      this.rocketUpVector.copy(this.launchSitePosition).normalize();
    }

    this.ngZone.run(() => {
      this.isImmersiveMode.set(true);
      this.launchPhase.set('COUNTDOWN');
      this.countdownMinimized.set(false);
      this.missionTime.set(0);
      this.fairingSeparated.set(false);
      this.payloadDeployed.set(false);
      this.stage2EngineActive.set(false);
      this.engineStatus.set(Array(9).fill(false));
      this.telemetry.set({ altitude: 0, velocity: 0, downrange: 0, gForce: 1.0, throttle: 0, maxQ: false, stage: 1 });
      this.currentCamera.set('LAUNCH_PAD');
      this.cameraTrackingMode.set('AUTO'); // Start in AUTO mode
    });

    // Stop the real-time countdown - simulation will handle timing
    this.stopLocalCountdown();

    setTimeout(() => this.onResize(), 50);

    // EXACT same controls as FDFG.txt
    this.controls.autoRotate = false;
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    this.controls.enableRotate = false;

    // CINEMATIC camera fly-in - EXACT SAME AS FDFG.txt but slightly closer
    // FDFG.txt: multiplyScalar(1.15), sideways(0.08), up(0.05)
    // Now: multiplyScalar(1.12), sideways(0.06), up(0.04) - slightly closer
    const targetCamPos = this.launchSitePosition.clone().multiplyScalar(1.12);
    const sideways = new THREE.Vector3().crossVectors(this.rocketUpVector, new THREE.Vector3(0, 1, 0)).normalize();
    targetCamPos.addScaledVector(sideways, 0.06);
    targetCamPos.addScaledVector(this.rocketUpVector, 0.04);

    gsap.to(this.camera.position, {
      x: targetCamPos.x,
      y: targetCamPos.y,
      z: targetCamPos.z,
      duration: 3,
      ease: 'power2.inOut'
    });

    // Look at the launch site
    gsap.to(this.controls.target, {
      x: this.launchSitePosition.x,
      y: this.launchSitePosition.y,
      z: this.launchSitePosition.z,
      duration: 3,
      ease: 'power2.inOut',
      onComplete: () => {
        this.createRocket();
        this.createParticleSystems();
        this.initTrajectoryVisualization();
        this.showTrajectoryVisualization();
        // Always start Go/No-Go poll after 2 seconds
        setTimeout(() => this.startGoNoGoPoll(), 2000);
        this.startLaunchSequence();
      }
    });
  }

  exitImmersiveLaunchMode(): void {
    if (this.launchAnimationId) {
      cancelAnimationFrame(this.launchAnimationId);
      this.launchAnimationId = undefined;
    }

    this.cleanupLaunch();
    this.hideTrajectoryVisualization();
    this.showGoNoGoPoll.set(false);
    this.goNoGoComplete.set(false);
    this.noGoSystem.set(null);

    gsap.to(this.camera.position, {
      x: this.originalCameraPos.x,
      y: this.originalCameraPos.y,
      z: this.originalCameraPos.z,
      duration: 2,
      ease: 'power2.inOut'
    });

    gsap.to(this.controls.target, {
      x: this.originalControlsTarget.x,
      y: this.originalControlsTarget.y,
      z: this.originalControlsTarget.z,
      duration: 2,
      ease: 'power2.inOut'
    });

    this.controls.enableZoom = true;
    this.controls.enablePan = true;
    this.controls.enableRotate = true;
    this.controls.autoRotate = this.autoRotate();
    // Reset zoom limits to normal
    this.controls.minDistance = 1.15;
    this.controls.maxDistance = 20;

    this.ngZone.run(() => {
      this.isImmersiveMode.set(false);
    });

    setTimeout(() => this.onResize(), 50);
    setTimeout(() => this.launchModeExited.emit(), 0);
  }

  setScenario(s: LaunchScenario): void {
    const previousScenario = this.selectedScenario();
    this.selectedScenario.set(s);

    // Handle Moon Landing System visibility
    if (s === 'MOON') {
      // Show moon system (Moon will be visible during Earth launch & transit)
      this.moonLandingSystem?.show();
    } else if (previousScenario === 'MOON') {
      // Switching away from MOON - hide moon system
      this.moonLandingSystem?.hide();
    }

    // Configure rocket for scenario
    if (this.rocketParts) {
      if (s === 'MOON') {
        // MOON SCENARIO: Show lunar lander components, hide satellite (no payload deployment)
        // Hide fairing - Starship HLS has no fairing!
        if (this.rocketParts.fairing) {
          this.rocketParts.fairing.visible = false;
        }
        if (this.rocketParts.landingLegs) {
          this.rocketParts.landingLegs.visible = true;
        }
        // Show lunar lander with all its components
        if (this.rocketParts.lunarLander) {
          this.rocketParts.lunarLander.visible = true;
        }
        // Reset leg deployment state for fresh landing
        this.legsDeployed = false;
        this.legsDeployProgress = 0;
        this.solarArraysDeployed = false;
        // Reset legs to stowed position
        if (this.rocketParts.landerLegs) {
          this.rocketParts.landerLegs.forEach((leg, index) => {
            const angle = (index / 6) * Math.PI * 2;
            leg.rotation.x = Math.sin(angle) * 0.5;
            leg.rotation.z = -Math.cos(angle) * 0.5;
          });
        }
        // Reset solar arrays to folded
        if (this.rocketParts.solarArrays) {
          this.rocketParts.solarArrays.forEach(arr => {
            arr.rotation.z = -Math.PI / 2; // Folded
          });
        }
        // Satellite stays hidden (won't be deployed)
        this.rocketParts.satellite.visible = false;
      } else {
        // STANDARD SCENARIO: Hide lunar lander, satellite can deploy
        // Show fairing for normal launches
        if (this.rocketParts.fairing) {
          this.rocketParts.fairing.visible = true;
        }
        if (this.rocketParts.landingLegs) {
          this.rocketParts.landingLegs.visible = false;
        }
        if (this.rocketParts.lunarLander) {
          this.rocketParts.lunarLander.visible = false;
        }
      }
    }

    // Regenerate planned trajectory for new scenario
    if (this.plannedTrajectoryLine && this.scene) {
      const newPoints = this.generatePlannedTrajectory();
      const newGeom = new THREE.BufferGeometry().setFromPoints(newPoints);
      this.plannedTrajectoryLine.geometry.dispose();
      this.plannedTrajectoryLine.geometry = newGeom;
      this.plannedTrajectoryLine.computeLineDistances();
    }
  }

  resetLaunch(): void {
    if (this.launchAnimationId) {
      cancelAnimationFrame(this.launchAnimationId);
      this.launchAnimationId = undefined;
    }

    this.cleanupLaunch();
    this.hideTrajectoryVisualization();

    const mission = this.currentMission();
    if (mission) {
      this.currentMission.set({ ...mission, secondsRemaining: 50 });
    }

    this.ngZone.run(() => {
      this.launchPhase.set('COUNTDOWN');
      this.countdownMinimized.set(false);
      this.missionTime.set(0);
      this.fairingSeparated.set(false);
      this.payloadDeployed.set(false);
      this.stage2EngineActive.set(false);
      this.engineStatus.set(Array(9).fill(false));
      this.telemetry.set({ altitude: 0, velocity: 0, downrange: 0, gForce: 1.0, throttle: 0, maxQ: false, stage: 1 });
      // Reset Go/No-Go and trajectory state
      this.showGoNoGoPoll.set(false);
      this.goNoGoComplete.set(false);
      this.noGoSystem.set(null);
      this.anomalyWarning.set(false);
      this.anomalyMode.set(false);
    });

    // Reset stage separation flag
    this.stage1Separated = false;

    // Reset Stage 2 deorbit state
    this.stage2Deorbiting = false;
    if (this.stage2DeorbitAnimationId) {
      cancelAnimationFrame(this.stage2DeorbitAnimationId);
      this.stage2DeorbitAnimationId = undefined;
    }

    // Reset lunar lander state
    this.legsDeployed = false;
    this.legsDeployProgress = 0;
    this.solarArraysDeployed = false;

    // Reset lunar lander components to stowed position
    if (this.rocketParts?.landerLegs) {
      this.rocketParts.landerLegs.forEach((leg, index) => {
        const angle = (index / 6) * Math.PI * 2;
        leg.rotation.x = Math.sin(angle) * 0.5;
        leg.rotation.z = -Math.cos(angle) * 0.5;
      });
    }
    if (this.rocketParts?.solarArrays) {
      this.rocketParts.solarArrays.forEach(arr => {
        arr.rotation.z = -Math.PI / 2; // Folded
      });
    }
    if (this.rocketParts?.rcsGlows) {
      this.rocketParts.rcsGlows.forEach(glow => {
        glow.intensity = 0;
      });
    }

    const sideways = new THREE.Vector3().crossVectors(this.rocketUpVector, new THREE.Vector3(0, 1, 0)).normalize();
    const targetPos = this.launchSitePosition.clone()
      .multiplyScalar(1.025)
      .addScaledVector(sideways, 0.02)
      .addScaledVector(this.rocketUpVector, 0.015);

    gsap.to(this.camera.position, {
      x: targetPos.x,
      y: targetPos.y,
      z: targetPos.z,
      duration: 1.5,
      ease: 'power2.inOut',
      onComplete: () => {
        this.createRocket();
        this.createParticleSystems();
        this.initTrajectoryVisualization();
        this.showTrajectoryVisualization();
        this.startLaunchSequence();
      }
    });

    gsap.to(this.controls.target, {
      x: this.launchSitePosition.x,
      y: this.launchSitePosition.y,
      z: this.launchSitePosition.z,
      duration: 1.5,
      ease: 'power2.inOut'
    });
  }

  private cleanupLaunch(): void {
    // Cancel stage1 falling animation
    if (this.stage1FallingAnimationId) {
      cancelAnimationFrame(this.stage1FallingAnimationId);
      this.stage1FallingAnimationId = undefined;
    }

    // Cancel stage2 deorbit animation
    if (this.stage2DeorbitAnimationId) {
      cancelAnimationFrame(this.stage2DeorbitAnimationId);
      this.stage2DeorbitAnimationId = undefined;
    }

    // Clear anomaly state
    this.ngZone.run(() => {
      this.anomalyMode.set(false);
      this.anomalyWarning.set(false);
      this.eventAnnouncement.set(null);
    });

    // Remove detached stage1 from scene if it exists
    if (this.rocketParts?.stage1 && this.rocketParts.stage1.parent === this.scene) {
      this.scene.remove(this.rocketParts.stage1);
    }

    if (this.rocketGroup) {
      this.scene.remove(this.rocketGroup);
      this.rocketGroup = undefined;
    }
    if (this.exhaustSystem?.points) {
      this.scene.remove(this.exhaustSystem.points);
      this.exhaustSystem = undefined;
    }
    if (this.smokeSystem?.points) {
      this.scene.remove(this.smokeSystem.points);
      this.smokeSystem = undefined;
    }
    if (this.stage2ExhaustSystem?.points) {
      this.scene.remove(this.stage2ExhaustSystem.points);
      this.stage2ExhaustSystem = undefined;
    }
    if (this.explosionSystem?.points) {
      this.scene.remove(this.explosionSystem.points);
      this.explosionSystem = undefined;
    }
    this.rocketParts = undefined;

    // Reset Moon Landing System
    if (this.moonLandingSystem) {
      this.moonLandingSystem.resetState();
      // Hide moon if not in MOON scenario
      if (this.selectedScenario() !== 'MOON') {
        this.moonLandingSystem.hide();
      }
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // 🇹🇳 TUNISIA FLAG CREATION
  // ═══════════════════════════════════════════════════════════════════════════
  private createTunisiaFlag(width: number, height: number): THREE.Mesh {
    // Create canvas texture for Tunisia flag
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 170; // 3:2 ratio
    const ctx = canvas.getContext('2d')!;
    
    // Red background
    ctx.fillStyle = '#E70013';
    ctx.fillRect(0, 0, 256, 170);
    
    // White circle in center
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(128, 85, 50, 0, Math.PI * 2);
    ctx.fill();
    
    // Red crescent (two circles)
    ctx.fillStyle = '#E70013';
    ctx.beginPath();
    ctx.arc(128, 85, 40, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(135, 85, 33, 0, Math.PI * 2);
    ctx.fill();
    
    // Red star (5-pointed)
    ctx.fillStyle = '#E70013';
    ctx.beginPath();
    const starX = 138, starY = 85, starR = 15;
    for (let i = 0; i < 5; i++) {
      const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
      const x = starX + Math.cos(angle) * starR;
      const y = starY + Math.sin(angle) * starR;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    
    const flagMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshStandardMaterial({
        map: texture,
        side: THREE.DoubleSide,
        metalness: 0.1,
        roughness: 0.8
      })
    );
    
    return flagMesh;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ROCKET CREATION - ULTRA DETAILED
  // ═══════════════════════════════════════════════════════════════════════════
  private createRocket(): void {
    this.rocketGroup = new THREE.Group();
    const s = 0.008;

    // ═══════════════════════════════════════════════════════════════════════
    // STAGE 1 - Main booster with EXTREME detail
    // ═══════════════════════════════════════════════════════════════════════
    const s1 = new THREE.Group();

    // Main body - white with subtle texture
    const s1Body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5*s, 0.6*s, 4*s, 48),
      new THREE.MeshStandardMaterial({
        color: 0xf8f8f8,
        metalness: 0.15,
        roughness: 0.5
      })
    );
    s1Body.position.y = 2*s;
    s1.add(s1Body);

    // 🇹🇳 Tunisia Flag on Stage 1
    const s1Flag = this.createTunisiaFlag(0.25*s, 0.17*s);
    s1Flag.position.set(0.46*s, 2.5*s, 0);
    s1Flag.rotation.y = Math.PI / 2;
    s1.add(s1Flag);
    
    // Second flag on opposite side
    const s1Flag2 = this.createTunisiaFlag(0.25*s, 0.17*s);
    s1Flag2.position.set(-0.46*s, 2.5*s, 0);
    s1Flag2.rotation.y = -Math.PI / 2;
    s1.add(s1Flag2);

    // Body stripes/panels (vertical lines)
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.008*s, 3.8*s, 0.02*s),
        new THREE.MeshStandardMaterial({ color: 0xe0e0e0, metalness: 0.3 })
      );
      stripe.position.set(
        Math.cos(angle) * 0.52 * s,
        2 * s,
        Math.sin(angle) * 0.52 * s
      );
      stripe.rotation.y = angle;
      s1.add(stripe);
    }

    // LOX tank line (darker band near top)
    const loxLine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52*s, 0.52*s, 0.05*s, 32),
      new THREE.MeshStandardMaterial({ color: 0xcccccc })
    );
    loxLine.position.y = 3.2*s;
    s1.add(loxLine);

    // RP-1 tank line (darker band near bottom)
    const rp1Line = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56*s, 0.56*s, 0.05*s, 32),
      new THREE.MeshStandardMaterial({ color: 0xcccccc })
    );
    rp1Line.position.y = 0.8*s;
    s1.add(rp1Line);

    // ═══ ADDITIONAL STAGE 1 DETAILS ═══

    // Cable raceways (2 running down the body)
    for (let i = 0; i < 2; i++) {
      const angle = (i / 2) * Math.PI + Math.PI/4;
      const raceway = new THREE.Mesh(
        new THREE.BoxGeometry(0.025*s, 3.5*s, 0.015*s),
        new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.6 })
      );
      raceway.position.set(
        Math.cos(angle) * 0.53 * s,
        2 * s,
        Math.sin(angle) * 0.53 * s
      );
      raceway.rotation.y = angle;
      s1.add(raceway);
    }

    // Access panels (rectangular hatches)
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2 + Math.PI/6;
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.12*s, 0.2*s, 0.008*s),
        new THREE.MeshStandardMaterial({ color: 0xe8e8e8, metalness: 0.2 })
      );
      panel.position.set(
        Math.cos(angle) * 0.51 * s,
        1.5 * s + i * 0.8 * s,
        Math.sin(angle) * 0.51 * s
      );
      panel.rotation.y = angle;
      s1.add(panel);

      // Panel screws (4 corners)
      for (let sx = 0; sx < 2; sx++) {
        for (let sy = 0; sy < 2; sy++) {
          const screw = new THREE.Mesh(
            new THREE.SphereGeometry(0.004*s, 6, 6),
            new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.9 })
          );
          screw.position.set(
            Math.cos(angle) * 0.515 * s + (sx - 0.5) * 0.1 * s * Math.sin(angle),
            1.5 * s + i * 0.8 * s + (sy - 0.5) * 0.15 * s,
            Math.sin(angle) * 0.515 * s - (sx - 0.5) * 0.1 * s * Math.cos(angle)
          );
          s1.add(screw);
        }
      }
    }

    // Cold gas thrusters (ACS) near the top
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI/8;
      const thruster = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015*s, 0.012*s, 0.04*s, 8),
        new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.8 })
      );
      thruster.position.set(
        Math.cos(angle) * 0.54 * s,
        3.6 * s,
        Math.sin(angle) * 0.54 * s
      );
      thruster.rotation.z = Math.PI/2;
      thruster.rotation.y = angle;
      s1.add(thruster);
    }

    // Flight termination system antenna
    const ftsAntenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008*s, 0.008*s, 0.15*s, 6),
      new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.7 })
    );
    ftsAntenna.position.set(0.52*s, 3.5*s, 0);
    ftsAntenna.rotation.z = -0.2;
    s1.add(ftsAntenna);

    // GPS antenna dome
    const gpsAntenna = new THREE.Mesh(
      new THREE.SphereGeometry(0.02*s, 8, 8, 0, Math.PI*2, 0, Math.PI/2),
      new THREE.MeshStandardMaterial({ color: 0xeeeeee, metalness: 0.3 })
    );
    gpsAntenna.position.set(-0.45*s, 3.7*s, 0.25*s);
    s1.add(gpsAntenna);

    // Pressurization lines (helium)
    for (let i = 0; i < 2; i++) {
      const angle = Math.PI/3 + i * Math.PI;
      const heLine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006*s, 0.006*s, 2.5*s, 6),
        new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.8 })
      );
      heLine.position.set(
        Math.cos(angle) * 0.48 * s,
        2.5 * s,
        Math.sin(angle) * 0.48 * s
      );
      s1.add(heLine);
    }

    // Weld lines (circumferential)
    for (let i = 0; i < 4; i++) {
      const weldLine = new THREE.Mesh(
        new THREE.TorusGeometry(0.51*s, 0.003*s, 4, 32),
        new THREE.MeshStandardMaterial({ color: 0xdddddd })
      );
      weldLine.rotation.x = Math.PI/2;
      weldLine.position.y = (i + 1) * 0.9 * s;
      s1.add(weldLine);
    }

    // Grid fins (4 of them) - MORE DETAILED
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const finGroup = new THREE.Group();

      // Main grid fin body
      const gridFin = new THREE.Mesh(
        new THREE.BoxGeometry(0.3*s, 0.025*s, 0.2*s),
        new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.85, roughness: 0.15 })
      );
      finGroup.add(gridFin);

      // Grid pattern (horizontal bars)
      for (let g = 0; g < 5; g++) {
        const gridBar = new THREE.Mesh(
          new THREE.BoxGeometry(0.28*s, 0.003*s, 0.008*s),
          new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.9 })
        );
        gridBar.position.z = (g - 2) * 0.04 * s;
        finGroup.add(gridBar);
      }

      // Hinge mechanism
      const hinge = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02*s, 0.02*s, 0.05*s, 8),
        new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.9 })
      );
      hinge.rotation.z = Math.PI/2;
      hinge.position.x = -0.12*s;
      finGroup.add(hinge);

      finGroup.position.set(
        Math.cos(angle) * 0.58 * s,
        3.85 * s,
        Math.sin(angle) * 0.58 * s
      );
      finGroup.rotation.y = angle;
      s1.add(finGroup);
    }

    // Landing legs (4 folded) - MORE DETAILED
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI/4;
      const legGroup = new THREE.Group();

      // Main leg strut
      const leg = new THREE.Mesh(
        new THREE.BoxGeometry(0.04*s, 0.7*s, 0.1*s),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.7, roughness: 0.3 })
      );
      legGroup.add(leg);

      // Leg foot
      const foot = new THREE.Mesh(
        new THREE.BoxGeometry(0.08*s, 0.05*s, 0.15*s),
        new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8 })
      );
      foot.position.y = -0.35*s;
      legGroup.add(foot);

      // Hydraulic pistons
      const piston = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008*s, 0.008*s, 0.5*s, 8),
        new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.95 })
      );
      piston.position.x = 0.025*s;
      piston.rotation.z = 0.1;
      legGroup.add(piston);

      legGroup.position.set(
        Math.cos(angle) * 0.62 * s,
        0.35 * s,
        Math.sin(angle) * 0.62 * s
      );
      legGroup.rotation.z = 0.12;
      legGroup.rotation.y = angle;
      s1.add(legGroup);
    }

    // Interstage - black with detail
    const interstage = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5*s, 0.52*s, 0.35*s, 48),
      new THREE.MeshStandardMaterial({ color: 0x0a0a0a, metalness: 0.5, roughness: 0.3 })
    );
    interstage.position.y = 4.18*s;
    s1.add(interstage);

    // Interstage separation bolts
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const bolt = new THREE.Mesh(
        new THREE.SphereGeometry(0.015*s, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.9 })
      );
      bolt.position.set(
        Math.cos(angle) * 0.51 * s,
        4.0 * s,
        Math.sin(angle) * 0.51 * s
      );
      s1.add(bolt);
    }

    // Octaweb engine mount
    const octaweb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45*s, 0.55*s, 0.15*s, 8),
      new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.7 })
    );
    octaweb.position.y = 0.05*s;
    s1.add(octaweb);

    // Race track (bottom ring)
    const raceTrack = new THREE.Mesh(
      new THREE.TorusGeometry(0.55*s, 0.025*s, 8, 32),
      new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8 })
    );
    raceTrack.rotation.x = Math.PI/2;
    raceTrack.position.y = -0.05*s;
    s1.add(raceTrack);

    // ENGINES - 9 Merlins with extreme detail
    const engines: THREE.Mesh[] = [];
    for (let i = 0; i < 9; i++) {
      const engGroup = new THREE.Group();

      // Engine combustion chamber
      const chamber = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06*s, 0.04*s, 0.15*s, 16),
        new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.85, roughness: 0.2 })
      );
      chamber.position.y = 0.05*s;
      engGroup.add(chamber);

      // Engine bell (nozzle)
      const bell = new THREE.Mesh(
        new THREE.ConeGeometry(0.12*s, 0.35*s, 24),
        new THREE.MeshStandardMaterial({
          color: 0x1a1a1a,
          metalness: 0.9,
          roughness: 0.15,
          emissive: 0x050505
        })
      );
      bell.rotation.x = Math.PI;
      bell.position.y = -0.15*s;
      engGroup.add(bell);

      // Nozzle exit ring (glowing during operation)
      const nozzleRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.1*s, 0.012*s, 8, 24),
        new THREE.MeshStandardMaterial({
          color: 0x553300,
          metalness: 0.9,
          emissive: 0x331100,
          emissiveIntensity: 0.3
        })
      );
      nozzleRing.rotation.x = Math.PI/2;
      nozzleRing.position.y = -0.32*s;
      engGroup.add(nozzleRing);

      // Turbopump assembly
      const turbopump = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03*s, 0.03*s, 0.1*s, 8),
        new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.8 })
      );
      turbopump.rotation.z = Math.PI/2;
      turbopump.position.set(0.09*s, 0.02*s, 0);
      engGroup.add(turbopump);

      // Turbopump exhaust
      const turbExhaust = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012*s, 0.018*s, 0.06*s, 8),
        new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.85 })
      );
      turbExhaust.position.set(0.12*s, -0.05*s, 0);
      turbExhaust.rotation.z = 0.5;
      engGroup.add(turbExhaust);

      // LOX inlet line
      const loxLine = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01*s, 0.01*s, 0.18*s, 6),
        new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.7 })
      );
      loxLine.position.set(0.04*s, 0.14*s, 0.04*s);
      loxLine.rotation.z = 0.2;
      engGroup.add(loxLine);

      // RP-1 inlet line
      const rp1Line = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008*s, 0.008*s, 0.15*s, 6),
        new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.7 })
      );
      rp1Line.position.set(-0.03*s, 0.12*s, 0.03*s);
      rp1Line.rotation.z = -0.25;
      engGroup.add(rp1Line);

      // Gimbal actuator (for outer 8 engines)
      if (i < 8) {
        const gimbal = new THREE.Mesh(
          new THREE.CylinderGeometry(0.012*s, 0.012*s, 0.08*s, 6),
          new THREE.MeshStandardMaterial({ color: 0x777777, metalness: 0.85 })
        );
        gimbal.position.set(-0.06*s, 0.08*s, 0);
        gimbal.rotation.z = 0.4;
        engGroup.add(gimbal);
      }

      // Igniter
      const igniter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008*s, 0.006*s, 0.04*s, 6),
        new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.7 })
      );
      igniter.position.set(0, 0.08*s, 0.05*s);
      engGroup.add(igniter);

      if (i < 8) {
        const angle = (i / 8) * Math.PI * 2;
        engGroup.position.x = Math.cos(angle) * 0.32 * s;
        engGroup.position.z = Math.sin(angle) * 0.32 * s;
      }
      engGroup.position.y = -0.08 * s;
      s1.add(engGroup);
      engines.push(bell);
    }

    // Engine heat shield (ablative)
    const heatShield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55*s, 0.58*s, 0.08*s, 32),
      new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.3, roughness: 0.8 })
    );
    heatShield.position.y = 0.04*s;
    s1.add(heatShield);

    this.rocketGroup.add(s1);

    // ═══════════════════════════════════════════════════════════════════════
    // STAGE 2 - Upper stage with EXTREME detail
    // ═══════════════════════════════════════════════════════════════════════
    const s2 = new THREE.Group();

    // Main body
    const s2Body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42*s, 0.48*s, 2.4*s, 48),
      new THREE.MeshStandardMaterial({
        color: 0xf8f8f8,
        metalness: 0.15,
        roughness: 0.5
      })
    );
    s2Body.position.y = 5.5*s;
    s2.add(s2Body);

    // 🇹🇳 Tunisia Flag on Stage 2
    const s2Flag = this.createTunisiaFlag(0.2*s, 0.13*s);
    s2Flag.position.set(0.43*s, 5.8*s, 0);
    s2Flag.rotation.y = Math.PI / 2;
    s2.add(s2Flag);
    
    const s2Flag2 = this.createTunisiaFlag(0.2*s, 0.13*s);
    s2Flag2.position.set(-0.43*s, 5.8*s, 0);
    s2Flag2.rotation.y = -Math.PI / 2;
    s2.add(s2Flag2);

    // Body stripes
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.006*s, 2.2*s, 0.015*s),
        new THREE.MeshStandardMaterial({ color: 0xe0e0e0, metalness: 0.3 })
      );
      stripe.position.set(
        Math.cos(angle) * 0.44 * s,
        5.5 * s,
        Math.sin(angle) * 0.44 * s
      );
      stripe.rotation.y = angle;
      s2.add(stripe);
    }

    // Stage 2 black band (aft skirt)
    const s2Band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.44*s, 0.48*s, 0.2*s, 32),
      new THREE.MeshStandardMaterial({ color: 0x0a0a0a, metalness: 0.5 })
    );
    s2Band.position.y = 4.4*s;
    s2.add(s2Band);

    // Helium bottles (COPVs) - visible through stage
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI/4;
      const copv = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.05*s, 0.4*s, 8, 12),
        new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.6 })
      );
      copv.position.set(
        Math.cos(angle) * 0.3 * s,
        5.2 * s,
        Math.sin(angle) * 0.3 * s
      );
      s2.add(copv);
    }

    // RCS thrusters (8 of them, grouped in pairs)
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const rcs = new THREE.Mesh(
        new THREE.BoxGeometry(0.03*s, 0.05*s, 0.025*s),
        new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8 })
      );
      rcs.position.set(
        Math.cos(angle) * 0.46 * s,
        5.8 * s,
        Math.sin(angle) * 0.46 * s
      );
      rcs.rotation.y = angle;
      s2.add(rcs);

      // RCS nozzle
      const rcsNozzle = new THREE.Mesh(
        new THREE.ConeGeometry(0.012*s, 0.025*s, 6),
        new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.9 })
      );
      rcsNozzle.position.set(
        Math.cos(angle) * 0.48 * s,
        5.8 * s,
        Math.sin(angle) * 0.48 * s
      );
      rcsNozzle.rotation.z = Math.PI/2;
      rcsNozzle.rotation.y = angle;
      s2.add(rcsNozzle);
    }

    // ═══ ADDITIONAL STAGE 2 DETAILS ═══

    // Avionics bay (forward skirt)
    const avionicsBay = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43*s, 0.42*s, 0.15*s, 32),
      new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.4 })
    );
    avionicsBay.position.y = 6.75*s;
    s2.add(avionicsBay);

    // Telemetry antennas (2)
    for (let i = 0; i < 2; i++) {
      const angle = Math.PI/2 + i * Math.PI;
      const antenna = new THREE.Mesh(
        new THREE.BoxGeometry(0.04*s, 0.08*s, 0.01*s),
        new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.7 })
      );
      antenna.position.set(
        Math.cos(angle) * 0.44 * s,
        6.5 * s,
        Math.sin(angle) * 0.44 * s
      );
      antenna.rotation.y = angle;
      s2.add(antenna);
    }

    // Pneumatic disconnect panel
    const disconnectPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.08*s, 0.06*s, 0.02*s),
      new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.6 })
    );
    disconnectPanel.position.set(0.44*s, 4.6*s, 0);
    s2.add(disconnectPanel);

    // Propellant fill/drain valves
    for (let i = 0; i < 2; i++) {
      const valve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015*s, 0.015*s, 0.03*s, 8),
        new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8 })
      );
      valve.position.set(
        Math.cos(i * Math.PI) * 0.45 * s,
        4.8 * s,
        Math.sin(i * Math.PI) * 0.45 * s
      );
      valve.rotation.z = Math.PI/2;
      s2.add(valve);
    }

    // Wiring harness
    const wiringHarness = new THREE.Mesh(
      new THREE.BoxGeometry(0.02*s, 2*s, 0.01*s),
      new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.5 })
    );
    wiringHarness.position.set(0.42*s, 5.5*s, 0.15*s);
    s2.add(wiringHarness);

    // Tank common bulkhead line
    const bulkheadLine = new THREE.Mesh(
      new THREE.TorusGeometry(0.41*s, 0.004*s, 4, 32),
      new THREE.MeshStandardMaterial({ color: 0xcccccc })
    );
    bulkheadLine.rotation.x = Math.PI/2;
    bulkheadLine.position.y = 5.5*s;
    s2.add(bulkheadLine);

    // Payload adapter ring
    const payloadAdapter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4*s, 0.42*s, 0.1*s, 32),
      new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.6 })
    );
    payloadAdapter.position.y = 6.85*s;
    s2.add(payloadAdapter);

    // MVac ENGINE - Vacuum optimized with large nozzle extension
    const s2EngGroup = new THREE.Group();

    // Combustion chamber
    const s2Chamber = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08*s, 0.06*s, 0.2*s, 16),
      new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.85 })
    );
    s2Chamber.position.y = 0.1*s;
    s2EngGroup.add(s2Chamber);

    // Main nozzle (regeneratively cooled section)
    const s2Bell = new THREE.Mesh(
      new THREE.ConeGeometry(0.15*s, 0.35*s, 32),
      new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        metalness: 0.9,
        roughness: 0.1
      })
    );
    s2Bell.rotation.x = Math.PI;
    s2Bell.position.y = -0.15*s;
    s2EngGroup.add(s2Bell);

    // Nozzle extension (niobium - radiatively cooled, reddish tint)
    const nozzleExt = new THREE.Mesh(
      new THREE.ConeGeometry(0.28*s, 0.5*s, 32, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x442222,
        metalness: 0.7,
        roughness: 0.4,
        side: THREE.DoubleSide
      })
    );
    nozzleExt.rotation.x = Math.PI;
    nozzleExt.position.y = -0.55*s;
    s2EngGroup.add(nozzleExt);

    // Nozzle exit ring
    const s2NozzleRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.26*s, 0.015*s, 8, 32),
      new THREE.MeshStandardMaterial({
        color: 0x553322,
        metalness: 0.85,
        emissive: 0x221100,
        emissiveIntensity: 0.2
      })
    );
    s2NozzleRing.rotation.x = Math.PI/2;
    s2NozzleRing.position.y = -0.78*s;
    s2EngGroup.add(s2NozzleRing);

    // Turbopump assembly
    const s2Turbo = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04*s, 0.04*s, 0.12*s, 8),
      new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.8 })
    );
    s2Turbo.rotation.z = Math.PI/2;
    s2Turbo.position.set(0.12*s, 0.05*s, 0);
    s2EngGroup.add(s2Turbo);

    // Gimbal actuators
    for (let i = 0; i < 2; i++) {
      const actuator = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015*s, 0.015*s, 0.15*s, 6),
        new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.9 })
      );
      actuator.position.set(
        i === 0 ? 0.1*s : -0.1*s,
        0.15*s,
        i === 0 ? 0.05*s : -0.05*s
      );
      actuator.rotation.z = 0.3 * (i === 0 ? 1 : -1);
      s2EngGroup.add(actuator);
    }

    s2EngGroup.position.y = 4.3*s;
    s2.add(s2EngGroup);

    // Engine glow (for when firing)
    const s2Glow = new THREE.PointLight(0xff6600, 0, 0.15);
    s2Glow.position.y = 3.5*s;
    s2.add(s2Glow);

    // ═══════════════════════════════════════════════════════════════════════
    // 🌙 EXTREME LUNAR LANDER - Starship HLS (Human Landing System)
    // ═══════════════════════════════════════════════════════════════════════
    const lunarLander = new THREE.Group();
    lunarLander.name = 'lunarLander';

    // Store individual leg groups for animation
    const landerLegsArray: THREE.Group[] = [];
    const rcsThrustersArray: THREE.Mesh[] = [];
    const rcsGlowsArray: THREE.PointLight[] = [];
    const windowsArray: THREE.Mesh[] = [];
    const solarArraysArray: THREE.Group[] = [];

    // --- HEAT SHIELD TILES (Bottom section) ---
    const heatShieldGroup = new THREE.Group();
    heatShieldGroup.name = 'heatShield';

    // Create hexagonal heat shield pattern
    const tileSize = 0.035 * s;
    const tileRows = 8;
    for (let row = 0; row < tileRows; row++) {
      const tilesInRow = 12 + row * 2;
      const rowY = 4.15 * s + row * tileSize * 0.9;
      for (let i = 0; i < tilesInRow; i++) {
        const angle = (i / tilesInRow) * Math.PI * 2;
        const tile = new THREE.Mesh(
          new THREE.CylinderGeometry(tileSize, tileSize, 0.003*s, 6),
          new THREE.MeshStandardMaterial({
            color: row < 3 ? 0x1a1a1a : 0x2a2a2a,
            metalness: 0.2,
            roughness: 0.9
          })
        );
        const radius = 0.44 * s + (row * 0.005 * s);
        tile.position.set(
          Math.cos(angle) * radius,
          rowY,
          Math.sin(angle) * radius
        );
        tile.rotation.z = Math.PI / 2;
        tile.rotation.y = angle;
        heatShieldGroup.add(tile);
      }
    }
    lunarLander.add(heatShieldGroup);

    // 🇹🇳 Tunisia Flag on Lunar Lander
    const landerFlag = this.createTunisiaFlag(0.15*s, 0.1*s);
    landerFlag.position.set(0.44*s, 5.5*s, 0);
    landerFlag.rotation.y = Math.PI / 2;
    lunarLander.add(landerFlag);
    
    const landerFlag2 = this.createTunisiaFlag(0.15*s, 0.1*s);
    landerFlag2.position.set(-0.44*s, 5.5*s, 0);
    landerFlag2.rotation.y = -Math.PI / 2;
    lunarLander.add(landerFlag2);

    // --- CREW WINDOWS (Multiple observation windows) ---
    const windowMaterial = new THREE.MeshStandardMaterial({
      color: 0x88ccff,
      metalness: 0.9,
      roughness: 0.1,
      emissive: 0x224466,
      emissiveIntensity: 0.3
    });

    // Main observation windows (4 large windows)
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const window = new THREE.Mesh(
        new THREE.BoxGeometry(0.08*s, 0.12*s, 0.01*s),
        windowMaterial
      );
      window.position.set(
        Math.cos(angle) * 0.44 * s,
        6.2 * s,
        Math.sin(angle) * 0.44 * s
      );
      window.rotation.y = angle;
      windowsArray.push(window);
      lunarLander.add(window);

      // Window frame
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.1*s, 0.14*s, 0.008*s),
        new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.7 })
      );
      frame.position.copy(window.position);
      frame.position.x *= 0.99;
      frame.position.z *= 0.99;
      frame.rotation.y = angle;
      lunarLander.add(frame);
    }

    // Small porthole windows (8)
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const porthole = new THREE.Mesh(
        new THREE.CircleGeometry(0.02*s, 16),
        windowMaterial
      );
      porthole.position.set(
        Math.cos(angle) * 0.445 * s,
        5.8 * s,
        Math.sin(angle) * 0.445 * s
      );
      porthole.rotation.y = angle + Math.PI / 2;
      windowsArray.push(porthole);
      lunarLander.add(porthole);
    }

    // --- CREW AIRLOCK & ELEVATOR ---
    const airlockGroup = new THREE.Group();
    airlockGroup.name = 'airlock';

    // Airlock housing
    const airlockHousing = new THREE.Mesh(
      new THREE.BoxGeometry(0.15*s, 0.25*s, 0.1*s),
      new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.5 })
    );
    airlockHousing.position.set(0.5*s, 5.5*s, 0);
    airlockGroup.add(airlockHousing);

    // Airlock door
    const airlockDoor = new THREE.Mesh(
      new THREE.BoxGeometry(0.08*s, 0.2*s, 0.02*s),
      new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.6 })
    );
    airlockDoor.position.set(0.56*s, 5.5*s, 0);
    airlockGroup.add(airlockDoor);

    // Door handle
    const doorHandle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008*s, 0.008*s, 0.04*s, 8),
      new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.8 })
    );
    doorHandle.rotation.z = Math.PI / 2;
    doorHandle.position.set(0.58*s, 5.5*s, 0);
    airlockGroup.add(doorHandle);
    lunarLander.add(airlockGroup);

    // Crew elevator track
    const elevatorGroup = new THREE.Group();
    elevatorGroup.name = 'elevator';

    const elevatorTrack = new THREE.Mesh(
      new THREE.BoxGeometry(0.02*s, 1.8*s, 0.02*s),
      new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.7 })
    );
    elevatorTrack.position.set(0.52*s, 4.8*s, 0);
    elevatorGroup.add(elevatorTrack);

    // Elevator platform
    const elevatorPlatform = new THREE.Mesh(
      new THREE.BoxGeometry(0.12*s, 0.015*s, 0.1*s),
      new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.5 })
    );
    elevatorPlatform.position.set(0.52*s, 5.0*s, 0);
    elevatorGroup.add(elevatorPlatform);

    // Elevator cables
    for (let c = 0; c < 2; c++) {
      const cable = new THREE.Mesh(
        new THREE.CylinderGeometry(0.003*s, 0.003*s, 1.5*s, 4),
        new THREE.MeshStandardMaterial({ color: 0x222222 })
      );
      cable.position.set(0.52*s, 5.4*s, (c - 0.5) * 0.06*s);
      elevatorGroup.add(cable);
    }
    lunarLander.add(elevatorGroup);

    // --- RCS THRUSTERS (24 thrusters in 6 pods) ---
    const rcsPositions = [
      { y: 6.5, angle: 0 },
      { y: 6.5, angle: Math.PI * 2/3 },
      { y: 6.5, angle: Math.PI * 4/3 },
      { y: 4.8, angle: Math.PI/3 },
      { y: 4.8, angle: Math.PI },
      { y: 4.8, angle: Math.PI * 5/3 }
    ];

    rcsPositions.forEach((pos, podIndex) => {
      const podGroup = new THREE.Group();

      // RCS pod housing
      const podHousing = new THREE.Mesh(
        new THREE.BoxGeometry(0.06*s, 0.08*s, 0.04*s),
        new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.6 })
      );
      podGroup.add(podHousing);

      // 4 thrusters per pod
      const thrusterOffsets = [
        { x: 0.02, y: 0.02, dir: new THREE.Vector3(1, 0, 0) },
        { x: -0.02, y: 0.02, dir: new THREE.Vector3(-1, 0, 0) },
        { x: 0, y: 0.035, dir: new THREE.Vector3(0, 1, 0) },
        { x: 0, y: -0.035, dir: new THREE.Vector3(0, -1, 0) }
      ];

      thrusterOffsets.forEach((offset, ti) => {
        const thruster = new THREE.Mesh(
          new THREE.ConeGeometry(0.008*s, 0.02*s, 8),
          new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            metalness: 0.9,
            emissive: 0x110000,
            emissiveIntensity: 0.1
          })
        );
        thruster.position.set(offset.x * s, offset.y * s, 0.025*s);
        thruster.rotation.x = Math.PI / 2;
        rcsThrustersArray.push(thruster);
        podGroup.add(thruster);

        // RCS glow (for firing effect)
        const rcsGlow = new THREE.PointLight(0xff4400, 0, 0.03);
        rcsGlow.position.copy(thruster.position);
        rcsGlow.position.z += 0.015*s;
        rcsGlowsArray.push(rcsGlow);
        podGroup.add(rcsGlow);
      });

      podGroup.position.set(
        Math.cos(pos.angle) * 0.48 * s,
        pos.y * s,
        Math.sin(pos.angle) * 0.48 * s
      );
      podGroup.rotation.y = pos.angle;
      lunarLander.add(podGroup);
    });

    // --- DEPLOYABLE SOLAR ARRAYS (2 large arrays) ---
    for (let sa = 0; sa < 2; sa++) {
      const solarArray = new THREE.Group();
      solarArray.name = `solarArray${sa}`;

      // Solar panel hinge
      const hinge = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015*s, 0.015*s, 0.08*s, 8),
        new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.7 })
      );
      hinge.rotation.z = Math.PI / 2;
      solarArray.add(hinge);

      // Solar panel arm
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.4*s, 0.01*s, 0.02*s),
        new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.5 })
      );
      arm.position.x = 0.2*s;
      solarArray.add(arm);

      // Solar cells (multiple segments)
      for (let seg = 0; seg < 4; seg++) {
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(0.08*s, 0.002*s, 0.15*s),
          new THREE.MeshStandardMaterial({
            color: 0x1a237e,
            metalness: 0.3,
            roughness: 0.4,
            emissive: 0x0d1157,
            emissiveIntensity: 0.2
          })
        );
        panel.position.set(0.08*s + seg * 0.09*s, 0.01*s, 0);
        solarArray.add(panel);

        // Panel grid lines
        for (let gl = 0; gl < 3; gl++) {
          const gridLine = new THREE.Mesh(
            new THREE.BoxGeometry(0.08*s, 0.003*s, 0.001*s),
            new THREE.MeshStandardMaterial({ color: 0xcccccc })
          );
          gridLine.position.set(0.08*s + seg * 0.09*s, 0.012*s, (gl - 1) * 0.04*s);
          solarArray.add(gridLine);
        }
      }

      // Position arrays on opposite sides
      const arrayAngle = sa * Math.PI;
      solarArray.position.set(
        Math.cos(arrayAngle) * 0.46 * s,
        6.0 * s,
        Math.sin(arrayAngle) * 0.46 * s
      );
      solarArray.rotation.y = arrayAngle;
      // Start folded (will animate to deployed)
      solarArray.rotation.z = -Math.PI / 2;
      solarArraysArray.push(solarArray);
      lunarLander.add(solarArray);
    }

    // --- HEADER TANKS (Visible spherical tanks for landing propellant) ---
    for (let ht = 0; ht < 2; ht++) {
      const headerTank = new THREE.Mesh(
        new THREE.SphereGeometry(0.12*s, 16, 12),
        new THREE.MeshStandardMaterial({
          color: 0xcccccc,
          metalness: 0.6,
          roughness: 0.3
        })
      );
      headerTank.position.set(
        Math.cos(ht * Math.PI + Math.PI/2) * 0.25 * s,
        6.6 * s,
        Math.sin(ht * Math.PI + Math.PI/2) * 0.25 * s
      );
      lunarLander.add(headerTank);

      // Tank mounting struts
      for (let st = 0; st < 3; st++) {
        const strut = new THREE.Mesh(
          new THREE.CylinderGeometry(0.006*s, 0.006*s, 0.15*s, 6),
          new THREE.MeshStandardMaterial({ color: 0x444444 })
        );
        const strutAngle = (st / 3) * Math.PI * 2;
        strut.position.copy(headerTank.position);
        strut.position.x += Math.cos(strutAngle) * 0.08 * s;
        strut.position.z += Math.sin(strutAngle) * 0.08 * s;
        strut.position.y -= 0.08 * s;
        strut.rotation.z = Math.cos(strutAngle) * 0.3;
        strut.rotation.x = Math.sin(strutAngle) * 0.3;
        lunarLander.add(strut);
      }
    }

    // --- COMMUNICATION ANTENNA ARRAY ---
    const antennaGroup = new THREE.Group();

    // Main high-gain antenna dish
    const dishGeom = new THREE.SphereGeometry(0.08*s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const landerDish = new THREE.Mesh(
      dishGeom,
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.3,
        roughness: 0.6,
        side: THREE.DoubleSide
      })
    );
    landerDish.rotation.x = -Math.PI / 4;
    landerDish.position.set(0, 6.95*s, 0.35*s);
    antennaGroup.add(landerDish);

    // Antenna feed
    const landerFeed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008*s, 0.015*s, 0.06*s, 8),
      new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.7 })
    );
    landerFeed.rotation.x = -Math.PI / 4;
    landerFeed.position.set(0, 6.92*s, 0.32*s);
    antennaGroup.add(landerFeed);

    // Omni antennas
    for (let oa = 0; oa < 4; oa++) {
      const omni = new THREE.Mesh(
        new THREE.CylinderGeometry(0.003*s, 0.003*s, 0.1*s, 6),
        new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.8 })
      );
      const omniAngle = (oa / 4) * Math.PI * 2 + Math.PI / 4;
      omni.position.set(
        Math.cos(omniAngle) * 0.38 * s,
        6.9 * s,
        Math.sin(omniAngle) * 0.38 * s
      );
      antennaGroup.add(omni);
    }
    lunarLander.add(antennaGroup);

    // --- STARSHIP HLS LANDING LEGS (6 clean legs) ---
    const landingLegs = new THREE.Group();
    landingLegs.name = 'landingLegs';

    const numLegs = 6;
    for (let i = 0; i < numLegs; i++) {
      const angle = (i / numLegs) * Math.PI * 2;
      const legGroup = new THREE.Group();
      legGroup.name = `leg${i}`;

      // Main leg strut - angled outward
      const mainStrut = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018*s, 0.022*s, 0.7*s, 8),
        new THREE.MeshStandardMaterial({
          color: 0x333333,
          metalness: 0.6,
          roughness: 0.4
        })
      );
      mainStrut.position.y = -0.35*s;
      legGroup.add(mainStrut);

      // Foot pad
      const footPad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06*s, 0.08*s, 0.015*s, 12),
        new THREE.MeshStandardMaterial({
          color: 0x444444,
          metalness: 0.5,
          roughness: 0.6
        })
      );
      footPad.position.y = -0.7*s;
      legGroup.add(footPad);

      // Position around body at aft section
      const radius = 0.4 * s;
      legGroup.position.set(
        Math.cos(angle) * radius,
        4.3 * s,
        Math.sin(angle) * radius
      );

      // START STOWED - legs tucked up along body (will animate to deployed)
      legGroup.rotation.x = Math.sin(angle) * 0.5;
      legGroup.rotation.z = -Math.cos(angle) * 0.5;

      landerLegsArray.push(legGroup);
      landingLegs.add(legGroup);
    }

    // Initially hidden - only visible in MOON scenario
    lunarLander.visible = false;
    landingLegs.visible = true;
    lunarLander.add(landingLegs);

    this.rocketGroup.add(s2);

    // Add lunar lander overlay (will be made visible only for MOON scenario)
    s2.add(lunarLander);

    // ═══════════════════════════════════════════════════════════════════════
    // PAYLOAD FAIRING - Detailed composite structure
    // ═══════════════════════════════════════════════════════════════════════
    const fairing = new THREE.Group();

    // Fairing barrel (two halves)
    const fairingHalf1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52*s, 0.52*s, 2*s, 24, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({
        color: 0xf0f0f0,
        metalness: 0.1,
        roughness: 0.6,
        side: THREE.DoubleSide
      })
    );
    fairingHalf1.position.y = 7.5*s;
    fairing.add(fairingHalf1);

    const fairingHalf2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52*s, 0.52*s, 2*s, 24, 1, false, Math.PI, Math.PI),
      new THREE.MeshStandardMaterial({
        color: 0xf0f0f0,
        metalness: 0.1,
        roughness: 0.6,
        side: THREE.DoubleSide
      })
    );
    fairingHalf2.position.y = 7.5*s;
    fairing.add(fairingHalf2);

    // 🇹🇳 Tunisia Flag on Fairing
    const fairingFlag = this.createTunisiaFlag(0.3*s, 0.2*s);
    fairingFlag.position.set(0.53*s, 7.5*s, 0);
    fairingFlag.rotation.y = Math.PI / 2;
    fairing.add(fairingFlag);
    
    const fairingFlag2 = this.createTunisiaFlag(0.3*s, 0.2*s);
    fairingFlag2.position.set(-0.53*s, 7.5*s, 0);
    fairingFlag2.rotation.y = -Math.PI / 2;
    fairing.add(fairingFlag2);

    // Nose cone (two halves)
    const noseHalf1 = new THREE.Mesh(
      new THREE.ConeGeometry(0.52*s, 1.2*s, 24, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({
        color: 0xf0f0f0,
        metalness: 0.1,
        roughness: 0.6,
        side: THREE.DoubleSide
      })
    );
    noseHalf1.position.y = 9.1*s;
    fairing.add(noseHalf1);

    const noseHalf2 = new THREE.Mesh(
      new THREE.ConeGeometry(0.52*s, 1.2*s, 24, 1, false, Math.PI, Math.PI),
      new THREE.MeshStandardMaterial({
        color: 0xf0f0f0,
        metalness: 0.1,
        roughness: 0.6,
        side: THREE.DoubleSide
      })
    );
    noseHalf2.position.y = 9.1*s;
    fairing.add(noseHalf2);

    // Acoustic panels (inside visible through gap)
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.01*s, 1.8*s, 0.25*s),
        new THREE.MeshStandardMaterial({ color: 0x333333 })
      );
      panel.position.set(
        Math.cos(angle) * 0.48 * s,
        7.5 * s,
        Math.sin(angle) * 0.48 * s
      );
      panel.rotation.y = angle;
      fairing.add(panel);
    }

    // Separation line
    const sepLine = new THREE.Mesh(
      new THREE.TorusGeometry(0.52*s, 0.008*s, 6, 32),
      new THREE.MeshStandardMaterial({ color: 0x222222 })
    );
    sepLine.rotation.x = Math.PI/2;
    sepLine.position.y = 7.5*s;
    fairing.add(sepLine);

    this.rocketGroup.add(fairing);

    // ═══════════════════════════════════════════════════════════════════════
    // SATELLITE PAYLOAD - Detailed with all components
    // ═══════════════════════════════════════════════════════════════════════
    const sat = new THREE.Group();

    // Main bus (body)
    const satBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.4*s, 0.3*s, 0.4*s),
      new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 0.7,
        roughness: 0.3,
        emissive: 0x3a2a08,
        emissiveIntensity: 0.4
      })
    );
    sat.add(satBody);

    // Thermal blanket panels
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const blanket = new THREE.Mesh(
        new THREE.PlaneGeometry(0.35*s, 0.25*s),
        new THREE.MeshStandardMaterial({
          color: 0xc0a030,
          metalness: 0.5,
          roughness: 0.4,
          side: THREE.DoubleSide
        })
      );
      if (i % 2 === 0) {
        blanket.position.set(i === 0 ? 0.201*s : -0.201*s, 0, 0);
        blanket.rotation.y = Math.PI/2;
      } else {
        blanket.position.set(0, 0, i === 1 ? 0.201*s : -0.201*s);
      }
      sat.add(blanket);
    }

    // Bus top (electronics bay)
    const satTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.32*s, 0.1*s, 0.32*s),
      new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.6 })
    );
    satTop.position.y = 0.2*s;
    sat.add(satTop);

    // Main antenna dish
    const dish = new THREE.Mesh(
      new THREE.SphereGeometry(0.12*s, 16, 8, 0, Math.PI*2, 0, Math.PI/2),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.3,
        roughness: 0.5,
        side: THREE.DoubleSide
      })
    );
    dish.rotation.x = Math.PI;
    dish.position.set(0, 0.25*s, 0.15*s);
    sat.add(dish);

    // Antenna feed
    const feed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015*s, 0.015*s, 0.1*s, 8),
      new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.8 })
    );
    feed.position.set(0, 0.32*s, 0.15*s);
    sat.add(feed);

    // Secondary antennas
    for (let i = 0; i < 2; i++) {
      const horn = new THREE.Mesh(
        new THREE.ConeGeometry(0.03*s, 0.08*s, 8),
        new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.7 })
      );
      horn.position.set(i === 0 ? 0.15*s : -0.15*s, 0.25*s, -0.1*s);
      horn.rotation.x = -0.3;
      sat.add(horn);
    }

    // SOLAR PANELS - Large and detailed
    const solarPanels: THREE.Group[] = [];
    for (let side = 0; side < 2; side++) {
      const panelGroup = new THREE.Group();

      // Panel frame
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.5*s, 0.02*s, 0.35*s),
        new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.6 })
      );
      panelGroup.add(frame);

      // Solar cells (blue with grid)
      const cells = new THREE.Mesh(
        new THREE.BoxGeometry(0.48*s, 0.008*s, 0.33*s),
        new THREE.MeshStandardMaterial({
          color: 0x1a237e,
          metalness: 0.4,
          roughness: 0.3,
          emissive: 0x0a1040,
          emissiveIntensity: 0.1
        })
      );
      cells.position.y = 0.015*s;
      panelGroup.add(cells);

      // Cell grid lines
      for (let g = 0; g < 8; g++) {
        const gridLine = new THREE.Mesh(
          new THREE.BoxGeometry(0.48*s, 0.002*s, 0.003*s),
          new THREE.MeshStandardMaterial({ color: 0x444444 })
        );
        gridLine.position.set(0, 0.02*s, (g - 3.5) * 0.04 * s);
        panelGroup.add(gridLine);
      }

      // Deployment hinge
      const hinge = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012*s, 0.012*s, 0.04*s, 6),
        new THREE.MeshStandardMaterial({ color: 0x555555, metalness: 0.8 })
      );
      hinge.rotation.z = Math.PI/2;
      hinge.position.x = side === 0 ? -0.25*s : 0.25*s;
      panelGroup.add(hinge);

      panelGroup.position.x = side === 0 ? 0.45*s : -0.45*s;
      panelGroup.rotation.z = side === 0 ? 0.05 : -0.05;

      sat.add(panelGroup);
      solarPanels.push(panelGroup);
    }

    // Star trackers
    for (let i = 0; i < 2; i++) {
      const tracker = new THREE.Mesh(
        new THREE.BoxGeometry(0.04*s, 0.06*s, 0.04*s),
        new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.5 })
      );
      tracker.position.set(
        i === 0 ? 0.12*s : -0.12*s,
        0.18*s,
        i === 0 ? 0.15*s : -0.15*s
      );
      tracker.rotation.x = -0.4;
      sat.add(tracker);
    }

    // Thruster pods
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI/4;
      const thruster = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02*s, 0.015*s, 0.05*s, 6),
        new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.7 })
      );
      thruster.position.set(
        Math.cos(angle) * 0.18 * s,
        -0.18 * s,
        Math.sin(angle) * 0.18 * s
      );
      sat.add(thruster);
    }

    // ═══ ADDITIONAL SATELLITE DETAILS ═══

    // Reaction wheels housing
    const reactionWheels = new THREE.Mesh(
      new THREE.BoxGeometry(0.12*s, 0.08*s, 0.12*s),
      new THREE.MeshStandardMaterial({ color: 0x2a2a2a, metalness: 0.6 })
    );
    reactionWheels.position.y = -0.08*s;
    sat.add(reactionWheels);

    // Battery pack
    const batteryPack = new THREE.Mesh(
      new THREE.BoxGeometry(0.15*s, 0.06*s, 0.1*s),
      new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.4 })
    );
    batteryPack.position.set(0.08*s, -0.12*s, 0);
    sat.add(batteryPack);

    // Sun sensors (4 corners)
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + Math.PI/4;
      const sunSensor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01*s, 0.01*s, 0.015*s, 6),
        new THREE.MeshStandardMaterial({ color: 0x444444, metalness: 0.8 })
      );
      sunSensor.position.set(
        Math.cos(angle) * 0.18 * s,
        0.16 * s,
        Math.sin(angle) * 0.18 * s
      );
      sat.add(sunSensor);
    }

    // Magnetometer boom
    const magBoom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005*s, 0.005*s, 0.2*s, 6),
      new THREE.MeshStandardMaterial({ color: 0x666666, metalness: 0.7 })
    );
    magBoom.position.set(-0.15*s, 0.1*s, -0.2*s);
    magBoom.rotation.x = -0.5;
    sat.add(magBoom);

    // Magnetometer sensor
    const magSensor = new THREE.Mesh(
      new THREE.BoxGeometry(0.02*s, 0.02*s, 0.02*s),
      new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.5 })
    );
    magSensor.position.set(-0.15*s, 0.2*s, -0.3*s);
    sat.add(magSensor);

    // Omni antennas (2)
    for (let i = 0; i < 2; i++) {
      const omniAntenna = new THREE.Mesh(
        new THREE.CylinderGeometry(0.003*s, 0.003*s, 0.1*s, 6),
        new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.8 })
      );
      omniAntenna.position.set(
        i === 0 ? 0.18*s : -0.18*s,
        0.2*s,
        0
      );
      omniAntenna.rotation.z = i === 0 ? 0.3 : -0.3;
      sat.add(omniAntenna);
    }

    // Thermal radiator panels (white)
    for (let i = 0; i < 2; i++) {
      const radiator = new THREE.Mesh(
        new THREE.BoxGeometry(0.18*s, 0.12*s, 0.005*s),
        new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.8 })
      );
      radiator.position.set(0, 0, i === 0 ? 0.21*s : -0.21*s);
      sat.add(radiator);
    }

    // Propellant tank (spherical)
    const propTank = new THREE.Mesh(
      new THREE.SphereGeometry(0.06*s, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.5 })
    );
    propTank.position.set(-0.1*s, -0.05*s, 0);
    sat.add(propTank);

    // Earth sensor
    const earthSensor = new THREE.Mesh(
      new THREE.ConeGeometry(0.02*s, 0.04*s, 8),
      new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.6 })
    );
    earthSensor.position.set(0, -0.18*s, 0);
    earthSensor.rotation.x = Math.PI;
    sat.add(earthSensor);

    // STATUS LIGHTS - Small glowing indicators visible in darkness
    const statusLight1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.008*s, 8, 8),
      new THREE.MeshStandardMaterial({
        color: 0x00ff00,
        emissive: 0x00ff00,
        emissiveIntensity: 2.0
      })
    );
    statusLight1.position.set(0.19*s, 0.1*s, 0.19*s);
    sat.add(statusLight1);

    const statusLight2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.008*s, 8, 8),
      new THREE.MeshStandardMaterial({
        color: 0xff3300,
        emissive: 0xff3300,
        emissiveIntensity: 2.0
      })
    );
    statusLight2.position.set(-0.19*s, 0.1*s, -0.19*s);
    sat.add(statusLight2);

    // SATELLITE POINT LIGHT - Subtle illumination to see satellite in shadow
    const satLight = new THREE.PointLight(0xffffee, 0.5, 0.15);
    satLight.position.set(0, 0, 0);
    sat.add(satLight);

    sat.position.y = 7.5*s;
    sat.visible = false;
    this.rocketGroup.add(sat);

    // ═══════════════════════════════════════════════════════════════════════
    // ENGINE GLOW LIGHT
    // ═══════════════════════════════════════════════════════════════════════
    const engineGlow = new THREE.PointLight(0xff4400, 0, 0.3);
    engineGlow.position.y = -0.15*s;
    this.rocketGroup.add(engineGlow);

    // Position rocket at launch site
    this.rocketGroup.position.copy(this.launchSitePosition);
    this.rocketGroup.position.addScaledVector(this.rocketUpVector, 0.001);

    // Orient rocket to point "up" from Earth surface
    const up = this.rocketUpVector.clone();
    const defaultUp = new THREE.Vector3(0, 1, 0);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(defaultUp, up);
    this.rocketGroup.quaternion.copy(quaternion);

    this.scene.add(this.rocketGroup);

    // Store references
    this.rocketParts = {
      stage1: s1,
      stage2: s2,
      fairing: fairing,
      fairingHalf1: fairingHalf1,
      fairingHalf2: fairingHalf2,
      noseHalf1: noseHalf1,
      noseHalf2: noseHalf2,
      satellite: sat,
      solarPanels: solarPanels,
      engines: engines,
      engineGlow: engineGlow,
      stage2Engine: s2EngGroup,
      stage2EngineGlow: s2Glow,
      landingLegs: landingLegs,
      // LUNAR LANDER PARTS
      lunarLander: lunarLander,
      landerLegs: landerLegsArray,
      heatShield: heatShieldGroup,
      solarArrays: solarArraysArray,
      rcsThrusters: rcsThrustersArray,
      rcsGlows: rcsGlowsArray,
      airlock: airlockGroup,
      windows: windowsArray,
      elevator: elevatorGroup
    };

    // Apply scenario-specific visibility AFTER rocket parts are created
    if (this.selectedScenario() === 'MOON') {
      // MOON: Show lander, hide fairing
      if (this.rocketParts.fairing) this.rocketParts.fairing.visible = false;
      if (this.rocketParts.lunarLander) this.rocketParts.lunarLander.visible = true;
      if (this.rocketParts.landingLegs) this.rocketParts.landingLegs.visible = true;
      if (this.rocketParts.satellite) this.rocketParts.satellite.visible = false;
    } else {
      // Standard: Show fairing, hide lander
      if (this.rocketParts.fairing) this.rocketParts.fairing.visible = true;
      if (this.rocketParts.lunarLander) this.rocketParts.lunarLander.visible = false;
      if (this.rocketParts.landingLegs) this.rocketParts.landingLegs.visible = false;
    }
  }

  private createParticleSystems(): void {
    // ═══════════════════════════════════════════════════════════════════════
    // MAIN EXHAUST - Intense multi-layer flame effect
    // ═══════════════════════════════════════════════════════════════════════
    const exCount = 1500;
    const exPos = new Float32Array(exCount * 3);
    const exCol = new Float32Array(exCount * 3);
    const exVel = new Float32Array(exCount * 3);

    for (let i = 0; i < exCount; i++) {
      // Varied flame colors
      const depth = Math.random();
      if (depth < 0.2) {
        exCol[i*3] = 1;
        exCol[i*3+1] = 0.95;
        exCol[i*3+2] = 0.7;
      } else if (depth < 0.5) {
        exCol[i*3] = 1;
        exCol[i*3+1] = 0.7 + Math.random() * 0.2;
        exCol[i*3+2] = 0.1;
      } else {
        exCol[i*3] = 1;
        exCol[i*3+1] = 0.2 + Math.random() * 0.4;
        exCol[i*3+2] = Math.random() * 0.1;
      }

      // Small random spread - main direction added in updateParticleSystems
      exVel[i*3] = (Math.random() - 0.5) * 0.002;
      exVel[i*3+1] = (Math.random() - 0.5) * 0.002;
      exVel[i*3+2] = (Math.random() - 0.5) * 0.002;
    }

    const exGeom = new THREE.BufferGeometry();
    exGeom.setAttribute('position', new THREE.BufferAttribute(exPos, 3));
    exGeom.setAttribute('color', new THREE.BufferAttribute(exCol, 3));

    const exMat = new THREE.PointsMaterial({
      size: 0.008, // Bigger particles
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const exPoints = new THREE.Points(exGeom, exMat);
    exPoints.visible = false;
    this.scene.add(exPoints);

    this.exhaustSystem = {
      points: exPoints,
      velocities: exVel,
      lifetimes: new Float32Array(exCount),
      active: false
    };

    // ═══════════════════════════════════════════════════════════════════════
    // SMOKE - Billowing pad smoke
    // ═══════════════════════════════════════════════════════════════════════
    const smCount = 400;
    const smPos = new Float32Array(smCount * 3);
    const smCol = new Float32Array(smCount * 3);
    const smVel = new Float32Array(smCount * 3);
    const smLife = new Float32Array(smCount);

    for (let i = 0; i < smCount; i++) {
      // Gray/white smoke
      const gray = 0.6 + Math.random() * 0.3;
      smCol[i*3] = gray;
      smCol[i*3+1] = gray;
      smCol[i*3+2] = gray;

      const angle = Math.random() * Math.PI * 2;
      const speed = 0.002 + Math.random() * 0.004;
      smVel[i*3] = Math.cos(angle) * speed;
      smVel[i*3+1] = Math.random() * 0.001; // Slight upward drift
      smVel[i*3+2] = Math.sin(angle) * speed;
      smLife[i] = Math.random();
    }

    const smGeom = new THREE.BufferGeometry();
    smGeom.setAttribute('position', new THREE.BufferAttribute(smPos, 3));
    smGeom.setAttribute('color', new THREE.BufferAttribute(smCol, 3));

    const smMat = new THREE.PointsMaterial({
      size: 0.02, // Bigger smoke puffs
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      depthWrite: false
    });

    const smPoints = new THREE.Points(smGeom, smMat);
    smPoints.visible = false;
    this.scene.add(smPoints);

    this.smokeSystem = {
      points: smPoints,
      velocities: smVel,
      lifetimes: smLife,
      active: false
    };

    // ═══════════════════════════════════════════════════════════════════════
    // STAGE 2 EXHAUST - Vacuum engine plume (wider, bluer)
    // ═══════════════════════════════════════════════════════════════════════
    const s2Count = 600;
    const s2Pos = new Float32Array(s2Count * 3);
    const s2Col = new Float32Array(s2Count * 3);
    const s2Vel = new Float32Array(s2Count * 3);

    for (let i = 0; i < s2Count; i++) {
      // Vacuum exhaust colors
      const depth = Math.random();
      if (depth < 0.3) {
        s2Col[i*3] = 1;
        s2Col[i*3+1] = 0.95;
        s2Col[i*3+2] = 0.9;
      } else if (depth < 0.6) {
        s2Col[i*3] = 0.8;
        s2Col[i*3+1] = 0.85;
        s2Col[i*3+2] = 1;
      } else {
        s2Col[i*3] = 1;
        s2Col[i*3+1] = 0.5 + Math.random() * 0.3;
        s2Col[i*3+2] = 0.1;
      }

      // Small random spread - main direction added in updateParticleSystems
      s2Vel[i*3] = (Math.random() - 0.5) * 0.002;
      s2Vel[i*3+1] = (Math.random() - 0.5) * 0.002;
      s2Vel[i*3+2] = (Math.random() - 0.5) * 0.002;
    }

    const s2Geom = new THREE.BufferGeometry();
    s2Geom.setAttribute('position', new THREE.BufferAttribute(s2Pos, 3));
    s2Geom.setAttribute('color', new THREE.BufferAttribute(s2Col, 3));

    const s2Mat = new THREE.PointsMaterial({
      size: 0.004,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const s2Points = new THREE.Points(s2Geom, s2Mat);
    s2Points.visible = false;
    this.scene.add(s2Points);

    this.stage2ExhaustSystem = {
      points: s2Points,
      velocities: s2Vel,
      lifetimes: new Float32Array(s2Count),
      active: false
    };
  }

  private startLaunchSequence(): void {
    // Animation timing: 150 mission seconds in 90 real seconds (1.5 minutes)
    const TIME_SCALE = 1.67;
    const failTime = 15 + Math.random() * 20; // Fail between T+15 and T+35 (during ASCENT/MAX_Q)
    let lastTime = performance.now();

    // ALWAYS start at T-30 seconds for consistent demo experience
    // This prevents any backend timing issues from affecting the demo
    let simulatedT = 30;

    // Initialize prevRocketQuat to current rocket orientation to prevent launch glitch
    if (this.rocketGroup) {
      this.prevRocketQuat.copy(this.rocketGroup.quaternion);
    }

    // Update the displayed countdown to match
    const mission = this.currentMission();
    if (mission) {
      this.ngZone.run(() => {
        this.currentMission.set({ ...mission, secondsRemaining: simulatedT });
      });
    }

    let explosionTriggered = false;
    let scrubTriggered = false;
    let lastPhase: LaunchPhase = 'COUNTDOWN';
    let lastUpdateTime = 0;
    let lastAnnouncedPhase: LaunchPhase = 'PRE_LAUNCH';
    let anomalyStarted = false;

    const update = () => {
      if (!this.isImmersiveMode()) return;
      if (explosionTriggered) return; // Stop updating after explosion

      const now = performance.now();
      const realDelta = (now - lastTime) / 1000; // Real seconds elapsed
      lastTime = now;

      // Advance simulated time
      simulatedT -= realDelta * TIME_SCALE;
      const T = simulatedT; // Seconds remaining (negative after liftoff)
      const ft = Math.max(0, -T); // Flight time (positive after liftoff)

      // Check for failure - start anomaly 3 seconds before explosion
      if (this.selectedScenario() === 'FAILURE' && !explosionTriggered) {
        const anomalyTime = failTime - 3; // Start anomaly 3s before fail

        if (ft >= anomalyTime && !anomalyStarted) {
          anomalyStarted = true;
          this.startAnomalySequence();
        }

        if (ft >= failTime) {
          explosionTriggered = true;
          this.ngZone.run(() => {
            this.anomalyWarning.set(false);
            this.anomalyMode.set(false);
          });
          this.triggerExplosion();
          return;
        }
      }

      // Determine current phase based on mission time
      // Check if mission was scrubbed first
      const globalPhase = this.launchPhase();
      if (globalPhase === 'SCRUBBED' || globalPhase === 'FAILURE') {
        return; // Stop the animation loop if scrubbed or failed
      }

      let currentPhase: LaunchPhase = 'COUNTDOWN';

      // Determine phase based on flight time
      // For MOON scenario: Earth launch phases first, then moon phases after TLI
      if (T > 3) {
        currentPhase = 'COUNTDOWN';
      } else if (T > 0) {
        currentPhase = 'IGNITION';
      } else if (ft < 5) {
        currentPhase = 'LIFTOFF';
      } else if (ft < 30) {
        currentPhase = 'ASCENT';
      } else if (ft < 40) {
        currentPhase = 'MAX_Q';
      } else if (ft < 50) {
        currentPhase = 'MECO';
      } else if (ft < 55) {
        currentPhase = 'STAGE_SEP';
      } else if (this.selectedScenario() === 'MOON') {
        // ═══════════════════════════════════════════════════════════════════
        // MOON SCENARIO - Separate timeline from standard missions
        // Total: 158 seconds (ft=0 to ft=158)
        // ═══════════════════════════════════════════════════════════════════
        if (ft < 70) {
          currentPhase = 'TLI';  // 55-70s: Trans-Lunar Injection burn
        } else if (ft < 95) {
          currentPhase = 'MOON_COAST';  // 70-95s: Coasting to moon
        } else if (ft < 110) {
          currentPhase = 'LOI';  // 95-110s: Lunar orbit insertion
        } else if (ft < 120) {
          currentPhase = 'DEORBIT';  // 110-120s: Deorbit burn
        } else if (ft < 145) {
          currentPhase = 'BELLY_FLOP';  // 120-145s: SLOW cinematic flip (25 seconds!)
        } else if (ft < 155) {
          currentPhase = 'TERMINAL';  // 145-155s: Terminal descent
        } else if (ft < 158) {
          currentPhase = 'HOVER';  // 155-158s: Final hover
        } else if (ft < 175) {
          currentPhase = 'TOUCHDOWN';  // 158-175s: On surface, enjoy the view!
        } else {
          currentPhase = 'LANDED';  // 175s+: Success announcement
        }

        // Moon system only needed for moon visibility, NOT lander animation
        // Our actual rocket (stage 2) does the landing!
      } else {
        // STANDARD SCENARIO: Continue with Earth orbit phases
        if (ft < 70) {
          currentPhase = 'SES1';
        } else if (ft < 80) {
          currentPhase = 'FAIRING_SEP';
        } else if (ft < 100) {
          currentPhase = 'COAST';
        } else if (ft < 115) {
          currentPhase = 'SES2';
        } else if (ft < 125) {
          currentPhase = 'SECO';
        } else if (ft < 140) {
          currentPhase = 'DEPLOY';
        } else {
          currentPhase = 'SUCCESS';
        }
      }

      // Only update Angular when phase changes or every 100ms for telemetry
      const shouldUpdateAngular = currentPhase !== lastPhase || (now - lastUpdateTime > 100);

      // Show event announcements when phase changes
      if (currentPhase !== lastAnnouncedPhase && !this.anomalyMode()) {
        lastAnnouncedPhase = currentPhase;
        switch (currentPhase) {
          case 'IGNITION':
            this.showEventAnnouncement('IGNITION');
            break;
          case 'LIFTOFF':
            this.showEventAnnouncement('🚀 LIFTOFF');
            break;
          case 'MAX_Q':
            this.showEventAnnouncement('MAX-Q');
            break;
          case 'MECO':
            this.showEventAnnouncement('MECO');
            break;
          case 'STAGE_SEP':
            this.showEventAnnouncement('STAGE SEPARATION');
            break;
          case 'SES1':
            this.showEventAnnouncement('SES-1 IGNITION');
            break;
          case 'FAIRING_SEP':
            this.showEventAnnouncement('FAIRING JETTISON');
            break;
          case 'SES2':
            this.showEventAnnouncement('SES-2 IGNITION');
            break;
          case 'SECO':
            this.showEventAnnouncement('SECO');
            break;
          case 'DEPLOY':
            this.showEventAnnouncement('🛰️ PAYLOAD DEPLOY');
            break;
          // Moon Landing Phase Announcements
          case 'TLI':
            this.showEventAnnouncement('🌙 TRANS-LUNAR INJECTION');
            break;
          case 'MOON_COAST':
            this.showEventAnnouncement('🌌 LUNAR TRANSIT');
            // Show solar array deployment announcement
            setTimeout(() => this.showEventAnnouncement('☀️ SOLAR ARRAYS DEPLOYING!'), 5000);
            break;
          case 'LOI':
            this.showEventAnnouncement('🌙 LUNAR ORBIT INSERTION');
            break;
          case 'DEORBIT':
            this.showEventAnnouncement('⬇️ DEORBIT BURN');
            break;
          case 'BELLY_FLOP':
            this.showEventAnnouncement('🚀 FLIP MANEUVER!');
            break;
          case 'TERMINAL':
            this.showEventAnnouncement('⚠️ TERMINAL DESCENT');
            // Show leg deployment announcement
            setTimeout(() => this.showEventAnnouncement('🦵 LEGS DEPLOYING!'), 2000);
            break;
          case 'HOVER':
            this.showEventAnnouncement('🎯 HOVER');
            break;
          case 'TOUCHDOWN':
            this.showEventAnnouncement('🌙 TOUCHDOWN!');
            break;
          case 'LANDED':
            this.showEventAnnouncement('✓ THE EAGLE HAS LANDED!');
            break;
        }

        // Update camera for moon phases on phase CHANGE only (not every frame)
        if (this.selectedScenario() === 'MOON' && this.moonLandingSystem && this.cameraTrackingMode() === 'AUTO') {
          const moonPhases: LaunchPhase[] = ['MOON_COAST', 'LOI', 'DEORBIT', 'BELLY_FLOP', 'TERMINAL', 'HOVER', 'TOUCHDOWN', 'LANDED'];
          if (moonPhases.includes(currentPhase)) {
            const camTarget = this.moonLandingSystem.getCameraTargetForPhase(currentPhase as MoonPhase);
            gsap.to(this.camera.position, {
              x: camTarget.position.x,
              y: camTarget.position.y,
              z: camTarget.position.z,
              duration: 2.5,
              ease: 'power2.inOut'
            });
            gsap.to(this.controls.target, {
              x: camTarget.target.x,
              y: camTarget.target.y,
              z: camTarget.target.z,
              duration: 2.5,
              ease: 'power2.inOut'
            });
          }
        }
      }

      if (shouldUpdateAngular) {
        lastUpdateTime = now;
        lastPhase = currentPhase;

        this.ngZone.run(() => {
          this.missionTime.set(ft);
          this.launchPhase.set(currentPhase);

          // Update PiP system with current phase
          this.pipSystem?.setPhase(currentPhase as AllPhases, this.selectedScenario() === 'MOON');

          // Update countdown display
          const mission = this.currentMission();
          if (mission) {
            this.currentMission.set({ ...mission, secondsRemaining: T });
          }

          // Calculate flight telemetry
          const isStage1 = ft < 50;
          const thrust = isStage1 ? 22 : (this.stage2EngineActive() ? 8 : 0);
          const vel = Math.min(7800, thrust * ft * 0.8);
          const alt = 0.4 * thrust * ft * ft;
          const dr = 0.2 * thrust * ft * ft * Math.sin(Math.min(ft / 60, 1) * Math.PI / 3);
          const gForce = isStage1 ? 1.0 + thrust / 9.81 * Math.min(1, ft / 30) : 1.2;

          // Phase-specific updates
          switch (currentPhase) {
            case 'COUNTDOWN':
              if (T <= 10 && !this.countdownMinimized()) {
                this.countdownMinimized.set(true);
              }
              this.telemetry.update(t => ({ ...t, throttle: T <= 10 ? Math.round((10 - T) * 10) : 0 }));
              break;
            case 'IGNITION':
              this.engineStatus.set(Array(9).fill(true));
              this.telemetry.update(t => ({ ...t, throttle: 100 }));
              this.showLensFlare.set(true);
              break;
            case 'LIFTOFF':
              this.telemetry.update(t => ({ ...t, altitude: alt / 1000, velocity: vel, downrange: dr / 1000, gForce }));
              if (ft < 0.5) {
                this.triggerShake('heavy');
                this.chromaticAberration.set(true);
                setTimeout(() => this.chromaticAberration.set(false), 200);
              }
              break;
            case 'ASCENT':
              this.telemetry.update(t => ({ ...t, altitude: alt / 1000, velocity: vel, downrange: dr / 1000, gForce }));
              break;
            case 'MAX_Q':
              this.telemetry.update(t => ({ ...t, maxQ: true, altitude: alt / 1000, velocity: vel, downrange: dr / 1000, gForce }));
              break;
            case 'MECO':
              this.telemetry.update(t => ({ ...t, maxQ: false, throttle: 0, altitude: alt / 1000, velocity: vel, downrange: dr / 1000, gForce }));
              this.engineStatus.set(Array(9).fill(false));
              this.showLensFlare.set(false);
              break;
            case 'STAGE_SEP':
              this.telemetry.update(t => ({ ...t, stage: 2, altitude: alt / 1000, velocity: vel, downrange: dr / 1000, gForce }));
              break;
            case 'SES1':
              this.telemetry.update(t => ({ ...t, throttle: 100, altitude: alt / 1000, velocity: vel, downrange: dr / 1000, gForce }));
              this.stage2EngineActive.set(true);
              this.showLensFlare.set(true);
              break;
            case 'FAIRING_SEP':
              this.telemetry.update(t => ({ ...t, altitude: alt / 1000, velocity: vel, downrange: dr / 1000, gForce }));
              if (ft >= 72) this.fairingSeparated.set(true);
              break;
            case 'COAST':
              this.telemetry.update(t => ({ ...t, throttle: 0, altitude: alt / 1000, velocity: vel, downrange: dr / 1000, gForce }));
              this.stage2EngineActive.set(false);
              this.showLensFlare.set(false);
              break;
            case 'SES2':
              this.telemetry.update(t => ({ ...t, throttle: 100, altitude: alt / 1000, velocity: vel, downrange: dr / 1000, gForce }));
              this.stage2EngineActive.set(true);
              this.showLensFlare.set(true);
              break;
            case 'SECO':
              this.telemetry.update(t => ({ ...t, throttle: 0, altitude: alt / 1000, velocity: vel, downrange: dr / 1000, gForce }));
              this.stage2EngineActive.set(false);
              this.showLensFlare.set(false);
              break;
            case 'DEPLOY':
              this.payloadDeployed.set(true);
              break;
            // MOON MISSION PHASES - Custom telemetry
            case 'TLI':  // Trans-Lunar Injection
              this.telemetry.update(t => ({ ...t, throttle: 100, altitude: 400 + ft * 10, velocity: 10800, gForce: 1.5, stage: 2 }));
              this.stage2EngineActive.set(true);
              this.showLensFlare.set(true);
              break;
            case 'MOON_COAST':  // Coasting to Moon
              this.telemetry.update(t => ({ ...t, throttle: 0, altitude: 50000 + (ft - 70) * 2000, velocity: 1000, gForce: 0, stage: 2 }));
              this.stage2EngineActive.set(false);
              this.showLensFlare.set(false);
              break;
            case 'LOI':  // Lunar Orbit Insertion
              this.telemetry.update(t => ({ ...t, throttle: 80, altitude: 100 - (ft - 95) * 5, velocity: 1600, gForce: 0.8, stage: 2 }));
              this.stage2EngineActive.set(true);
              this.showLensFlare.set(true);
              break;
            case 'DEORBIT':  // Deorbit burn
              this.telemetry.update(t => ({ ...t, throttle: 60, altitude: 50 - (ft - 110) * 3, velocity: 500, gForce: 0.5, stage: 2 }));
              this.stage2EngineActive.set(true);
              this.showLensFlare.set(true);
              break;
            case 'BELLY_FLOP':  // Flip maneuver
              this.telemetry.update(t => ({ ...t, throttle: 100, altitude: 20 - (ft - 120) * 0.5, velocity: 200 - (ft - 120) * 5, gForce: 1.2, stage: 2 }));
              this.stage2EngineActive.set(true);
              this.showLensFlare.set(true);
              break;
            case 'TERMINAL':  // Terminal descent
              this.telemetry.update(t => ({ ...t, throttle: 80, altitude: Math.max(0.1, 8 - (ft - 145) * 0.5), velocity: Math.max(10, 100 - (ft - 145) * 8), gForce: 1.0, stage: 2 }));
              this.stage2EngineActive.set(true);
              this.showLensFlare.set(true);
              break;
            case 'HOVER':  // Hover phase
              this.telemetry.update(t => ({ ...t, throttle: 40, altitude: 0.05, velocity: 5, gForce: 0.16, stage: 2 }));
              this.stage2EngineActive.set(true);
              this.showLensFlare.set(true);
              break;
            case 'TOUCHDOWN':  // Touchdown!
              this.telemetry.update(t => ({ ...t, throttle: 0, altitude: 0, velocity: 0, gForce: 0.16, stage: 2 }));
              this.stage2EngineActive.set(false);
              this.showLensFlare.set(false);
              break;
            case 'SUCCESS':
              // Emit outside change detection cycle
              setTimeout(() => this.missionCompleted.emit({ success: true, missionId: this.currentMission()?.missionId }), 0);
              return;
            case 'LANDED':  // Moon mission success - keep phase as LANDED for UI
              // Don't change to SUCCESS - keep LANDED for proper UI display
              // Emit outside change detection cycle
              setTimeout(() => this.missionCompleted.emit({ success: true, missionId: this.currentMission()?.missionId }), 0);
              return;
          }
        });
      }

      // Stop animation on success or landed - BUT set final position first for MOON!
      if (currentPhase === 'SUCCESS' || currentPhase === 'LANDED') {
        // For MOON scenario, set final landed position before stopping
        if (this.selectedScenario() === 'MOON' && this.moonLandingSystem && this.rocketGroup) {
          const moonPos = this.moonLandingSystem.getMoonPosition();
          const moonRadius = 0.27;
          const s = 0.008;
          const landerFeetOffset = 3.6 * s; // New leg feet position (4.3*s attach - 0.7*s length)
          // Final position: Lander feet touching moon surface
          this.rocketGroup.position.set(
            moonPos.x,
            moonPos.y + moonRadius - landerFeetOffset,
            moonPos.z
          );
          // Final rotation: vertical, nose up
          this.rocketGroup.rotation.set(0, 0, 0);
        }
        return;
      }

      // Three.js updates (outside Angular zone)
      switch (currentPhase as LaunchPhase) {
        case 'IGNITION':
          if (this.exhaustSystem) { this.exhaustSystem.points.visible = true; this.exhaustSystem.active = true; }
          if (this.smokeSystem) { this.smokeSystem.points.visible = true; this.smokeSystem.active = true; }
          if (this.rocketParts?.engineGlow) this.rocketParts.engineGlow.intensity = 4;
          break;
        case 'ASCENT':
          if (ft > 10 && this.smokeSystem) this.smokeSystem.points.visible = false;
          break;
        case 'MECO':
          if (this.exhaustSystem) this.exhaustSystem.points.visible = false;
          if (this.rocketParts?.engineGlow) this.rocketParts.engineGlow.intensity = 0;
          break;
        case 'STAGE_SEP':
          this.animateStageSeparation(ft - 50);
          break;
        case 'SES1':
        case 'SES2':
        case 'TLI':  // Trans-Lunar Injection - engines on!
          if (this.rocketParts?.stage2EngineGlow) this.rocketParts.stage2EngineGlow.intensity = 3;
          if (this.stage2ExhaustSystem) {
            this.stage2ExhaustSystem.points.visible = true;
            this.stage2ExhaustSystem.active = true;
          }
          break;
        case 'FAIRING_SEP':
          if (ft >= 72) this.animateFairingSeparation(ft - 72);
          break;
        case 'DEPLOY':
          this.animateSatelliteDeployment(ft - 125);
          break;
        case 'COAST':
        case 'SECO':
          if (this.rocketParts?.stage2EngineGlow) this.rocketParts.stage2EngineGlow.intensity = 0;
          if (this.stage2ExhaustSystem) this.stage2ExhaustSystem.points.visible = false;
          break;
        case 'MOON_COAST':  // Coast to moon - engines off but rocket visible
          if (this.rocketParts?.stage2EngineGlow) this.rocketParts.stage2EngineGlow.intensity = 0;
          if (this.stage2ExhaustSystem) this.stage2ExhaustSystem.points.visible = false;
          break;
        case 'LOI':  // Lunar Orbit Insertion - engines ON for braking
        case 'DEORBIT':  // Deorbit burn - engines ON
        case 'TERMINAL':  // Terminal descent - engines ON
        case 'HOVER':  // Hover - engines ON
          if (this.rocketParts?.stage2EngineGlow) this.rocketParts.stage2EngineGlow.intensity = 2;
          if (this.stage2ExhaustSystem) {
            this.stage2ExhaustSystem.points.visible = true;
            this.stage2ExhaustSystem.active = true;
          }
          break;
        case 'BELLY_FLOP':  // Flip maneuver - engines ON for flip
          if (this.rocketParts?.stage2EngineGlow) this.rocketParts.stage2EngineGlow.intensity = 3;
          if (this.stage2ExhaustSystem) {
            this.stage2ExhaustSystem.points.visible = true;
            this.stage2ExhaustSystem.active = true;
          }
          break;
        case 'TOUCHDOWN':
        case 'LANDED':  // On surface - engines off
          if (this.rocketParts?.stage2EngineGlow) this.rocketParts.stage2EngineGlow.intensity = 0;
          if (this.stage2ExhaustSystem) this.stage2ExhaustSystem.points.visible = false;
          break;
      }

      // Update rocket position - ALWAYS for MOON scenario (handles all phases internally)
      // For standard scenarios, skip moon phases
      if (ft > 0 && !['SUCCESS', 'FAILURE'].includes(currentPhase)) {
        if (this.selectedScenario() === 'MOON' || !['MOON_COAST', 'LOI', 'DEORBIT', 'BELLY_FLOP', 'TERMINAL', 'HOVER', 'TOUCHDOWN', 'LANDED'].includes(currentPhase)) {
          this.updateRocketPosition(ft);
        }
      }

      this.updateParticleSystems(ft);
      this.updateCameraTracking(ft);

      // Update lunar lander animations (leg deployment, RCS, windows, solar arrays)
      this.updateLunarLanderAnimations(currentPhase, ft);

      // Update new features
      this.updatePhaseTimeline(-T); // Pass countdown time
      if (ft > 0) {
        this.updateActualTrajectory();
      }

      this.launchAnimationId = requestAnimationFrame(update);
    };

    update();
  }

  // Store previous rotation for SLERP
  private prevRocketQuat = new THREE.Quaternion();

  private updateRocketPosition(t: number): void {
    if (!this.rocketGroup) return;

    // MOON SCENARIO - Complete journey from Earth to Moon landing
    if (this.selectedScenario() === 'MOON' && this.moonLandingSystem) {
      const moonPos = this.moonLandingSystem.getMoonPosition();
      const moonRadius = 0.27;
      const s = 0.008; // Rocket scale factor
      // Landing legs when deployed: attached at 4.2*s, foot pads extend -1.25*s = bottom at ~2.95*s
      const landerFeetOffset = 3.6 * s; // New leg feet position (4.3*s attach - 0.7*s length)

      // Lander landing - account for deployed landing leg feet!
      // rocketGroup.y + landerFeetOffset = moonRadius + small gap
      const landingAltitude = moonRadius - landerFeetOffset;

      // Total journey time
      const totalTime = 158;

      // Key control points for the MAIN bezier curve (Earth to Moon approach)
      const P0 = this.launchSitePosition.clone(); // Start: Earth surface
      const toMoonDir = new THREE.Vector3().subVectors(moonPos, P0).normalize();

      // P1: Initial ascent - up and curving toward moon
      const P1 = P0.clone()
        .addScaledVector(this.rocketUpVector, 0.3)
        .addScaledVector(toMoonDir, 0.15);

      // P2: High arc point
      const P2 = new THREE.Vector3().lerpVectors(P0, moonPos, 0.5);
      P2.y += 0.5;
      P2.addScaledVector(toMoonDir, 0.2);

      // P3: Moon approach point - WELL ABOVE surface, no offset during approach!
      const P3 = moonPos.clone().add(new THREE.Vector3(0, moonRadius + 0.1, 0));

      let pos: THREE.Vector3;
      let targetQuat = new THREE.Quaternion();
      let useSlerp = true; // Whether to use SLERP or direct assignment

      // Use ft-based timing to match phase timing exactly
      // DEORBIT ends at ft=120, BELLY_FLOP at ft=145, TERMINAL/HOVER at ft=158

      if (t < 120) {
        // ════════════════════════════════════════════════════════════════
        // TRANSIT PHASE (0-120s): Earth to Moon approach on bezier curve
        // ════════════════════════════════════════════════════════════════
        const p = t / 120; // 0 to 1 within transit (0-120 seconds)

        // Cubic bezier: (1-t)³P0 + 3(1-t)²tP1 + 3(1-t)t²P2 + t³P3
        const mt = 1 - p;
        const mt2 = mt * mt;
        const mt3 = mt2 * mt;
        const p2 = p * p;
        const p3 = p2 * p;

        pos = new THREE.Vector3(
          mt3*P0.x + 3*mt2*p*P1.x + 3*mt*p2*P2.x + p3*P3.x,
          mt3*P0.y + 3*mt2*p*P1.y + 3*mt*p2*P2.y + p3*P3.y,
          mt3*P0.z + 3*mt2*p*P1.z + 3*mt*p2*P2.z + p3*P3.z
        );

        // Calculate tangent for smooth rotation along path
        const d0 = new THREE.Vector3().subVectors(P1, P0);
        const d1 = new THREE.Vector3().subVectors(P2, P1);
        const d2 = new THREE.Vector3().subVectors(P3, P2);

        const tangent = new THREE.Vector3(
          3*mt2*d0.x + 6*mt*p*d1.x + 3*p2*d2.x,
          3*mt2*d0.y + 6*mt*p*d1.y + 3*p2*d2.y,
          3*mt2*d0.z + 6*mt*p*d1.z + 3*p2*d2.z
        ).normalize();

        // Rotation: nose pointing along flight path
        const lookTarget = pos.clone().add(tangent);
        const tempObj = new THREE.Object3D();
        tempObj.position.copy(pos);
        tempObj.lookAt(lookTarget);
        tempObj.rotateX(Math.PI / 2);
        targetQuat.copy(tempObj.quaternion);
        useSlerp = true; // Use SLERP for smooth transit

      } else if (t < 145) {
        // ════════════════════════════════════════════════════════════════
        // BELLY_FLOP (120-145s): SLOW cinematic flip - 25 seconds!
        // ════════════════════════════════════════════════════════════════
        const p = (t - 120) / 25; // 0 to 1 over 25 seconds
        const easeP = p * p * (3 - 2 * p); // Smooth ease in-out

        // Altitudes: start from approach endpoint, descend during flip
        const startAlt = moonRadius + 0.1; // Match P3 approach altitude
        const endAlt = moonRadius + 0.05; // End flip above surface
        const altitude = startAlt + (endAlt - startAlt) * easeP;

        pos = new THREE.Vector3(moonPos.x, moonPos.y + altitude, moonPos.z);

        // Flip to vertical: rotation (0,0,0) = nose up, engines down toward moon
        targetQuat.setFromEuler(new THREE.Euler(0, 0, 0));
        useSlerp = true;

      } else {
        // ════════════════════════════════════════════════════════════════
        // TERMINAL + HOVER (145-158s): Vertical descent to surface
        // ════════════════════════════════════════════════════════════════
        const p = Math.min(1, (t - 145) / 13); // 0 to 1 over 13 seconds (145-158)
        const easeP = p * p * (3 - 2 * p);

        const startAlt = moonRadius + 0.05; // Match end of BELLY_FLOP
        const endAlt = landingAltitude;
        const altitude = startAlt + (endAlt - startAlt) * easeP;

        pos = new THREE.Vector3(moonPos.x, moonPos.y + altitude, moonPos.z);

        // Stay vertical
        targetQuat.setFromEuler(new THREE.Euler(0, 0, 0));
        useSlerp = true;
      }

      // Apply position
      this.rocketGroup.position.copy(pos);

      // Apply rotation - SLERP for smooth interpolation
      if (useSlerp && this.prevRocketQuat.lengthSq() > 0.5) {
        this.rocketGroup.quaternion.slerpQuaternions(
          this.prevRocketQuat,
          targetQuat,
          0.08 // Smoother rotation - 8% per frame
        );
      } else {
        this.rocketGroup.quaternion.copy(targetQuat);
      }
      this.prevRocketQuat.copy(this.rocketGroup.quaternion);

    } else {
      // ═══════════════════════════════════════════════════════════════════
      // STANDARD SCENARIO - Realistic curved trajectory to LEO
      // ═══════════════════════════════════════════════════════════════════

      // Orbital altitude - visually high above Earth (Earth radius = 1.0)
      const orbitalAltitude = 0.25; // ~25% above surface - clearly visible high orbit!
      const orbitRadius = this.EARTH_RADIUS + orbitalAltitude;

      // Calculate orbit direction - perpendicular to up vector (tangent to Earth)
      const orbitDir = new THREE.Vector3().crossVectors(this.rocketUpVector, new THREE.Vector3(0, 1, 0));
      if (orbitDir.length() < 0.1) {
        orbitDir.crossVectors(this.rocketUpVector, new THREE.Vector3(1, 0, 0));
      }
      orbitDir.normalize();

      // Bezier control points for realistic gravity turn trajectory
      const P0 = this.launchSitePosition.clone(); // Start: Earth surface

      // P1: EXTENDED vertical ascent - Stage 1 burns bright and long!
      const P1 = P0.clone().addScaledVector(this.rocketUpVector, 0.18);

      // P2: Gravity turn arc - curve toward orbital direction
      const P2 = P0.clone()
        .addScaledVector(this.rocketUpVector, orbitalAltitude * 0.8)
        .addScaledVector(orbitDir, 0.2);

      // P3: Final orbital position - high and far along orbit track
      const P3 = P0.clone()
        .normalize()
        .multiplyScalar(orbitRadius)
        .addScaledVector(orbitDir, 0.4);

      // Timeline: 0-130s to reach orbit
      const orbitTime = 130;
      const p = Math.min(1, t / orbitTime);

      // Cubic bezier calculation
      const mt = 1 - p;
      const mt2 = mt * mt;
      const mt3 = mt2 * mt;
      const p2 = p * p;
      const p3 = p2 * p;

      const pos = new THREE.Vector3(
        mt3*P0.x + 3*mt2*p*P1.x + 3*mt*p2*P2.x + p3*P3.x,
        mt3*P0.y + 3*mt2*p*P1.y + 3*mt*p2*P2.y + p3*P3.y,
        mt3*P0.z + 3*mt2*p*P1.z + 3*mt*p2*P2.z + p3*P3.z
      );

      // Calculate tangent for rocket orientation (nose points along flight path)
      const d0 = new THREE.Vector3().subVectors(P1, P0);
      const d1 = new THREE.Vector3().subVectors(P2, P1);
      const d2 = new THREE.Vector3().subVectors(P3, P2);

      const tangent = new THREE.Vector3(
        3*mt2*d0.x + 6*mt*p*d1.x + 3*p2*d2.x,
        3*mt2*d0.y + 6*mt*p*d1.y + 3*p2*d2.y,
        3*mt2*d0.z + 6*mt*p*d1.z + 3*p2*d2.z
      ).normalize();

      // Apply position
      this.rocketGroup.position.copy(pos);

      // Rotation: nose pointing along flight path
      const lookTarget = pos.clone().add(tangent);
      const tempObj = new THREE.Object3D();
      tempObj.position.copy(pos);
      tempObj.lookAt(lookTarget);
      tempObj.rotateX(Math.PI / 2); // Rocket's nose is +Y, not +Z

      // Smooth rotation with SLERP
      const targetQuat = tempObj.quaternion;
      if (this.prevRocketQuat.lengthSq() > 0.5) {
        this.rocketGroup.quaternion.slerpQuaternions(
          this.prevRocketQuat,
          targetQuat,
          0.05
        );
      } else {
        this.rocketGroup.quaternion.copy(targetQuat);
      }
      this.prevRocketQuat.copy(this.rocketGroup.quaternion);
    }
  }

  private stage1Separated = false; // Flag to prevent multiple separation attempts
  private stage2Deorbiting = false; // Flag for Stage 2 reentry
  private stage2DeorbitAnimationId?: number; // Animation frame ID
  private legsDeployed = false; // Flag for lunar lander leg deployment
  private legsDeployProgress = 0; // 0 = stowed, 1 = deployed
  private solarArraysDeployed = false; // Flag for solar array deployment

  private animateStageSeparation(dt: number): void {
    if (!this.rocketParts || !this.rocketGroup) return;

    // On first frame of separation, detach stage1 to scene (only once!)
    if (!this.stage1Separated && this.rocketParts.stage1.parent === this.rocketGroup) {
      this.stage1Separated = true; // Set flag FIRST to prevent re-entry

      // Get world position and rotation before detaching
      const worldPos = new THREE.Vector3();
      const worldQuat = new THREE.Quaternion();
      this.rocketParts.stage1.getWorldPosition(worldPos);
      this.rocketParts.stage1.getWorldQuaternion(worldQuat);

      // Remove from rocket group and add to scene
      this.rocketGroup.remove(this.rocketParts.stage1);
      this.scene.add(this.rocketParts.stage1);

      // Apply world transform
      this.rocketParts.stage1.position.copy(worldPos);
      this.rocketParts.stage1.quaternion.copy(worldQuat);

      // DEFERRED: Start falling animation after a short delay to prevent freeze
      setTimeout(() => {
        requestAnimationFrame(() => this.animateStage1Falling());
      }, 100);
    }
  }

  private animateStage1Falling(): void {
    if (!this.rocketParts?.stage1) return;

    const stage1 = this.rocketParts.stage1;

    const animate = () => {
      if (!stage1.visible || !this.isImmersiveMode()) {
        return;
      }

      // Fall back toward Earth (opposite of up vector) with increasing speed
      stage1.position.addScaledVector(this.rocketUpVector, -0.0004);

      // Tumble
      stage1.rotateX(0.015);
      stage1.rotateZ(0.008);
      stage1.rotateY(0.003);

      // Check if fallen back to Earth or too far - then hide
      const distFromCenter = stage1.position.length();
      if (distFromCenter < this.EARTH_RADIUS * 0.98 || distFromCenter > 5) {
        stage1.visible = false;
        return;
      }

      this.stage1FallingAnimationId = requestAnimationFrame(animate);
    };

    animate();
  }

  private animateFairingSeparation(dt: number): void {
    if (!this.rocketParts) return;

    // Dramatic fairing separation with tumbling
    this.rocketParts.fairingHalf1.position.x += dt * 0.00015;
    this.rocketParts.fairingHalf1.position.y -= dt * 0.00005;
    this.rocketParts.fairingHalf1.rotation.z -= dt * 0.015;
    this.rocketParts.fairingHalf1.rotation.x += dt * 0.008;

    this.rocketParts.fairingHalf2.position.x -= dt * 0.00015;
    this.rocketParts.fairingHalf2.position.y -= dt * 0.00005;
    this.rocketParts.fairingHalf2.rotation.z += dt * 0.015;
    this.rocketParts.fairingHalf2.rotation.x -= dt * 0.008;

    if (dt > 5) {
      this.rocketParts.fairing.visible = false;
      this.rocketParts.satellite.visible = true;
    }
  }

  // ═══════════════════════════════════════════════════════════════════════
  // 🌙 LUNAR LANDER ANIMATIONS - EXTREME EFFECTS!
  // ═══════════════════════════════════════════════════════════════════════

  /**
   * Animate landing leg deployment - called during TERMINAL phase
   * Legs smoothly swing from stowed (folded up) to deployed (angled out)
   */
  private animateLegDeployment(progress: number): void {
    if (!this.rocketParts?.landerLegs) return;
    
    // Smooth easing for deployment
    const easeProgress = progress * progress * (3 - 2 * progress);
    this.legsDeployProgress = easeProgress;
    
    this.rocketParts.landerLegs.forEach((leg, index) => {
      const angle = (index / 6) * Math.PI * 2;
      
      // Stowed: legs tucked up along body
      const stowedX = Math.sin(angle) * 0.5;
      const stowedZ = -Math.cos(angle) * 0.5;
      
      // Deployed: legs pointing straight down
      const deployedX = 0;
      const deployedZ = 0;
      
      // Interpolate rotation
      leg.rotation.x = stowedX + (deployedX - stowedX) * easeProgress;
      leg.rotation.z = stowedZ + (deployedZ - stowedZ) * easeProgress;
    });
    
    if (progress >= 1) {
      this.legsDeployed = true;
    }
  }

  /**
   * Animate solar array deployment - called during MOON_COAST phase
   * Arrays unfold from stowed (vertical) to deployed (horizontal)
   */
  private animateSolarArrayDeployment(progress: number): void {
    if (!this.rocketParts?.solarArrays) return;

    // Smooth easing
    const easeProgress = progress * progress * (3 - 2 * progress);

    this.rocketParts.solarArrays.forEach((array) => {
      // Rotate from -PI/2 (folded) to 0 (deployed)
      array.rotation.z = -Math.PI / 2 * (1 - easeProgress);
    });

    if (progress >= 1) {
      this.solarArraysDeployed = true;
    }
  }

  /**
   * Fire RCS thrusters with visual effect
   * Creates pulsing glow on active thrusters
   */
  private fireRCS(thrusterIndices: number[], intensity: number = 1): void {
    if (!this.rocketParts?.rcsGlows) return;

    this.rocketParts.rcsGlows.forEach((glow, index) => {
      if (thrusterIndices.includes(index)) {
        // Fire this thruster with pulsing effect
        glow.intensity = intensity * (0.8 + Math.random() * 0.4);
      } else {
        // Fade out inactive thrusters
        glow.intensity *= 0.9;
      }
    });
  }

  /**
   * Fire RCS for attitude control during descent
   * Called every frame during BELLY_FLOP and TERMINAL phases
   */
  private animateRCSFiring(phase: string, time: number): void {
    if (!this.rocketParts?.rcsGlows) return;

    const numThrusters = this.rocketParts.rcsGlows.length;

    switch (phase) {
      case 'BELLY_FLOP':
        // Rapid firing during flip - alternating thrusters
        const flipPattern = Math.floor(time * 4) % 4;
        const flipThrusters = [];
        for (let i = flipPattern; i < numThrusters; i += 4) {
          flipThrusters.push(i);
        }
        this.fireRCS(flipThrusters, 2.5);
        break;

      case 'TERMINAL':
        // Slower, stabilizing bursts
        const terminalPattern = Math.floor(time * 2) % 6;
        const terminalThrusters = [];
        for (let i = terminalPattern; i < numThrusters; i += 6) {
          terminalThrusters.push(i);
        }
        this.fireRCS(terminalThrusters, 1.5);
        break;

      case 'HOVER':
        // Very gentle corrections
        if (Math.random() < 0.1) {
          const randomThruster = Math.floor(Math.random() * numThrusters);
          this.fireRCS([randomThruster], 0.8);
        } else {
          this.fireRCS([], 0); // All off, fading
        }
        break;

      default:
        // All RCS off
        this.fireRCS([], 0);
    }
  }

  /**
   * Pulse window lights for crew activity indication
   */
  private animateWindowLights(time: number, landed: boolean): void {
    if (!this.rocketParts?.windows) return;

    this.rocketParts.windows.forEach((window, index) => {
      const material = window.material as THREE.MeshStandardMaterial;
      if (landed) {
        // Steady warm glow when landed
        material.emissiveIntensity = 0.5 + Math.sin(time * 0.5 + index) * 0.1;
      } else {
        // Pulsing during descent
        material.emissiveIntensity = 0.2 + Math.sin(time * 2 + index * 0.5) * 0.15;
      }
    });
  }

  /**
   * Animate heat shield tiles glowing during high-speed phases
   */
  private animateHeatShieldGlow(phase: string, time: number): void {
    if (!this.rocketParts?.heatShield) return;

    // Heat shield glows during descent phases
    const glowPhases = ['DEORBIT', 'BELLY_FLOP', 'TERMINAL'];
    const shouldGlow = glowPhases.includes(phase);

    this.rocketParts.heatShield.children.forEach((tile, index) => {
      const mesh = tile as THREE.Mesh;
      const material = mesh.material as THREE.MeshStandardMaterial;

      if (shouldGlow) {
        // Pulsing orange/red glow simulating heat
        const heatIntensity = phase === 'BELLY_FLOP' ? 0.4 : 0.2;
        const pulse = Math.sin(time * 3 + index * 0.1) * 0.1;
        material.emissive = new THREE.Color(0xff4400);
        material.emissiveIntensity = heatIntensity + pulse;
      } else {
        // Cool down after landing
        material.emissiveIntensity *= 0.95;
      }
    });
  }

  /**
   * Master function to update all lunar lander animations
   * Called from the main animation loop during moon phases
   */
  private updateLunarLanderAnimations(phase: string, flightTime: number): void {
    if (this.selectedScenario() !== 'MOON' || !this.rocketParts?.lunarLander) return;

    // Solar array deployment during coast phase (70-95s)
    if (phase === 'MOON_COAST' && !this.solarArraysDeployed) {
      const coastProgress = (flightTime - 75) / 15; // Deploy over 15 seconds starting at t=75
      if (coastProgress > 0 && coastProgress <= 1) {
        this.animateSolarArrayDeployment(coastProgress);
      } else if (coastProgress > 1) {
        this.animateSolarArrayDeployment(1);
      }
    }

    // Leg deployment during terminal descent (145-150s)
    if ((phase === 'TERMINAL' || phase === 'HOVER') && !this.legsDeployed) {
      const legProgress = (flightTime - 145) / 5; // Deploy over 5 seconds
      if (legProgress > 0 && legProgress <= 1) {
        this.animateLegDeployment(legProgress);
        // Trigger heavy shake when legs start deploying
        if (legProgress < 0.1) {
          this.triggerShake('medium');
        }
      } else if (legProgress > 1) {
        this.animateLegDeployment(1);
      }
    }

    // RCS firing effects
    if (['BELLY_FLOP', 'TERMINAL', 'HOVER'].includes(phase)) {
      this.animateRCSFiring(phase, flightTime);
    }

    // Heat shield glow during descent
    if (['DEORBIT', 'BELLY_FLOP', 'TERMINAL', 'HOVER', 'LANDED'].includes(phase)) {
      this.animateHeatShieldGlow(phase, flightTime);
    }

    // Window light animation
    this.animateWindowLights(flightTime, phase === 'LANDED');
  }

  private animateSatelliteDeployment(dt: number): void {
    if (!this.rocketParts) return;

    if (dt > 2) {
      this.rocketParts.satellite.position.y += dt * 0.00006;
      this.rocketParts.satellite.rotation.y += 0.012;

      if (this.rocketParts.solarPanels.length >= 2) {
        const panelExtend = Math.min(0.002, dt * 0.00015);
        this.rocketParts.solarPanels[0].position.x = 0.0009 + panelExtend;
        this.rocketParts.solarPanels[0].scale.x = 1 + dt * 0.1;
        this.rocketParts.solarPanels[1].position.x = -0.0009 - panelExtend;
        this.rocketParts.solarPanels[1].scale.x = 1 + dt * 0.1;
      }

      // After satellite is deployed, trigger Stage 2 deorbit (only in standard scenarios)
      if (dt > 8 && !this.stage2Deorbiting && this.selectedScenario() !== 'MOON') {
        this.stage2Deorbiting = true;
        this.startStage2Reentry();
      }
    }
  }

  /**
   * Stage 2 cinematic reentry - deorbit burn then fiery destruction!
   */
  private startStage2Reentry(): void {
    if (!this.rocketParts?.stage2 || !this.rocketGroup) return;

    // Detach Stage 2 from rocket group to scene
    const worldPos = new THREE.Vector3();
    const worldQuat = new THREE.Quaternion();
    this.rocketParts.stage2.getWorldPosition(worldPos);
    this.rocketParts.stage2.getWorldQuaternion(worldQuat);

    this.rocketGroup.remove(this.rocketParts.stage2);
    this.scene.add(this.rocketParts.stage2);

    this.rocketParts.stage2.position.copy(worldPos);
    this.rocketParts.stage2.quaternion.copy(worldQuat);

    // Hide exhaust - we'll show reentry effects instead
    if (this.stage2ExhaustSystem) {
      this.stage2ExhaustSystem.points.visible = false;
    }
    if (this.rocketParts.stage2EngineGlow) {
      this.rocketParts.stage2EngineGlow.intensity = 0;
    }

    // Start reentry animation
    this.animateStage2Reentry();
  }

  private animateStage2Reentry(): void {
    if (!this.rocketParts?.stage2) return;

    const stage2 = this.rocketParts.stage2;
    const startTime = performance.now();
    const reentryDuration = 10000; // 10 seconds total reentry

    // ═══════════════════════════════════════════════════════════════════════
    // CURVED REENTRY TRAJECTORY - Realistic deorbit path!
    // ═══════════════════════════════════════════════════════════════════════

    // Capture starting position
    const P0 = stage2.position.clone();

    // Calculate orbital velocity direction (tangent to orbit)
    const radialDir = P0.clone().normalize();
    const orbitVelDir = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), radialDir).normalize();
    if (orbitVelDir.length() < 0.1) {
      orbitVelDir.crossVectors(new THREE.Vector3(1, 0, 0), radialDir).normalize();
    }

    // P1: Continue forward in orbit briefly (coasting after deorbit burn)
    const P1 = P0.clone().addScaledVector(orbitVelDir, 0.15);

    // P2: Arc down - losing altitude while still moving forward
    const midPoint = P0.clone().addScaledVector(orbitVelDir, 0.25);
    const P2 = midPoint.normalize().multiplyScalar(this.EARTH_RADIUS + 0.08); // Lower altitude

    // P3: Final burnup point - low in atmosphere, far along track
    const burnupPoint = P0.clone().addScaledVector(orbitVelDir, 0.4);
    const P3 = burnupPoint.normalize().multiplyScalar(this.EARTH_RADIUS + 0.015); // Just above surface

    // Create reentry heating glow
    const heatGlow = new THREE.PointLight(0xff4400, 0, 0.8);
    stage2.add(heatGlow);

    // Create plasma trail (larger, more dramatic)
    const trailCount = 800;
    const trailPos = new Float32Array(trailCount * 3);
    const trailCol = new Float32Array(trailCount * 3);

    for (let i = 0; i < trailCount; i++) {
      trailPos[i*3] = P0.x;
      trailPos[i*3+1] = P0.y;
      trailPos[i*3+2] = P0.z;
      trailCol[i*3] = 1;
      trailCol[i*3+1] = 0.5;
      trailCol[i*3+2] = 0.1;
    }

    const trailGeom = new THREE.BufferGeometry();
    trailGeom.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    trailGeom.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));

    const trailMat = new THREE.PointsMaterial({
      size: 0.02,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const trail = new THREE.Points(trailGeom, trailMat);
    this.scene.add(trail);

    // Store previous position for rotation
    let prevPos = P0.clone();

    const animate = () => {
      if (!this.isImmersiveMode() || !stage2.visible) {
        this.scene.remove(trail);
        if (heatGlow.parent) stage2.remove(heatGlow);
        trailGeom.dispose();
        trailMat.dispose();
        return;
      }

      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / reentryDuration);

      // ═══════════════════════════════════════════════════════════════════
      // BEZIER CURVE POSITION - Smooth curved reentry!
      // ═══════════════════════════════════════════════════════════════════
      const t = progress;
      const mt = 1 - t;
      const mt2 = mt * mt;
      const mt3 = mt2 * mt;
      const t2 = t * t;
      const t3 = t2 * t;

      const newPos = new THREE.Vector3(
        mt3*P0.x + 3*mt2*t*P1.x + 3*mt*t2*P2.x + t3*P3.x,
        mt3*P0.y + 3*mt2*t*P1.y + 3*mt*t2*P2.y + t3*P3.y,
        mt3*P0.z + 3*mt2*t*P1.z + 3*mt*t2*P2.z + t3*P3.z
      );

      stage2.position.copy(newPos);

      // ═══════════════════════════════════════════════════════════════════
      // ROTATION - Point along velocity vector + tumbling
      // ═══════════════════════════════════════════════════════════════════
      const velocity = new THREE.Vector3().subVectors(newPos, prevPos);
      if (velocity.length() > 0.0001) {
        // Base orientation: nose forward along velocity
        const lookTarget = newPos.clone().add(velocity.normalize());
        stage2.lookAt(lookTarget);
        stage2.rotateX(Math.PI / 2);
      }

      // Add tumbling that increases over time
      const tumbleAmount = progress * progress * 0.15;
      stage2.rotateX(Math.sin(elapsed * 0.003) * tumbleAmount);
      stage2.rotateZ(Math.cos(elapsed * 0.004) * tumbleAmount);
      stage2.rotateY(Math.sin(elapsed * 0.002) * tumbleAmount * 0.5);

      prevPos.copy(newPos);

      // ═══════════════════════════════════════════════════════════════════
      // HEATING EFFECTS - Glow intensifies during peak heating
      // ═══════════════════════════════════════════════════════════════════
      const altitude = newPos.length() - this.EARTH_RADIUS;
      const heatingPhase = Math.max(0, 1 - altitude / 0.15); // More heat at lower altitude

      heatGlow.intensity = heatingPhase * 8;
      // Color shifts orange -> red -> white hot
      const hue = 0.08 - heatingPhase * 0.08;
      const lightness = 0.5 + heatingPhase * 0.3;
      heatGlow.color.setHSL(Math.max(0, hue), 1, lightness);

      // ═══════════════════════════════════════════════════════════════════
      // PLASMA TRAIL - Fiery particles streaming behind
      // ═══════════════════════════════════════════════════════════════════
      const positions = trail.geometry.attributes['position'].array as Float32Array;
      const colors = trail.geometry.attributes['color'].array as Float32Array;

      // Shift all particles back
      for (let i = trailCount - 1; i > 0; i--) {
        positions[i*3] = positions[(i-1)*3];
        positions[i*3+1] = positions[(i-1)*3+1];
        positions[i*3+2] = positions[(i-1)*3+2];

        // Fade and cool colors
        colors[i*3] = colors[(i-1)*3] * 0.985;
        colors[i*3+1] = colors[(i-1)*3+1] * 0.96;
        colors[i*3+2] = colors[(i-1)*3+2] * 0.9;
      }

      // Spawn new particles at stage2 with spread
      const spread = 0.015 + heatingPhase * 0.02;
      positions[0] = newPos.x + (Math.random() - 0.5) * spread;
      positions[1] = newPos.y + (Math.random() - 0.5) * spread;
      positions[2] = newPos.z + (Math.random() - 0.5) * spread;

      // Hot colors based on heating
      colors[0] = 1;
      colors[1] = 0.2 + Math.random() * 0.5 * (1 - heatingPhase * 0.5);
      colors[2] = heatingPhase > 0.7 ? 0.3 + Math.random() * 0.3 : 0;

      trail.geometry.attributes['position'].needsUpdate = true;
      trail.geometry.attributes['color'].needsUpdate = true;

      // ═══════════════════════════════════════════════════════════════════
      // BURNUP CHECK
      // ═══════════════════════════════════════════════════════════════════
      if (altitude < 0.02 || progress >= 1) {
        // Stage 2 burns up!
        stage2.visible = false;
        stage2.remove(heatGlow);

        // Create final breakup particles
        this.createBreakupDebris(newPos);

        // Fade trail
        gsap.to(trailMat, {
          opacity: 0,
          duration: 1.5,
          onComplete: () => {
            this.scene.remove(trail);
            trailGeom.dispose();
            trailMat.dispose();
          }
        });
        return;
      }

      this.stage2DeorbitAnimationId = requestAnimationFrame(animate);
    };

    animate();
  }

  /**
   * Create debris particles when Stage 2 breaks apart
   */
  private createBreakupDebris(position: THREE.Vector3): void {
    const debrisCount = 300;
    const debrisPos = new Float32Array(debrisCount * 3);
    const debrisCol = new Float32Array(debrisCount * 3);
    const debrisVel: THREE.Vector3[] = [];

    for (let i = 0; i < debrisCount; i++) {
      debrisPos[i*3] = position.x;
      debrisPos[i*3+1] = position.y;
      debrisPos[i*3+2] = position.z;

      // Hot debris colors
      debrisCol[i*3] = 1;
      debrisCol[i*3+1] = 0.3 + Math.random() * 0.5;
      debrisCol[i*3+2] = Math.random() * 0.2;

      // Random velocities - explosion outward
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.02
      );
      debrisVel.push(vel);
    }

    const debrisGeom = new THREE.BufferGeometry();
    debrisGeom.setAttribute('position', new THREE.BufferAttribute(debrisPos, 3));
    debrisGeom.setAttribute('color', new THREE.BufferAttribute(debrisCol, 3));

    const debrisMat = new THREE.PointsMaterial({
      size: 0.012,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const debris = new THREE.Points(debrisGeom, debrisMat);
    this.scene.add(debris);

    const startTime = performance.now();
    const debrisDuration = 3000;

    const animateDebris = () => {
      const elapsed = performance.now() - startTime;
      const progress = elapsed / debrisDuration;

      if (progress >= 1 || !this.isImmersiveMode()) {
        this.scene.remove(debris);
        debrisGeom.dispose();
        debrisMat.dispose();
        return;
      }

      const positions = debris.geometry.attributes['position'].array as Float32Array;
      const colors = debris.geometry.attributes['color'].array as Float32Array;

      for (let i = 0; i < debrisCount; i++) {
        // Move debris
        positions[i*3] += debrisVel[i].x;
        positions[i*3+1] += debrisVel[i].y;
        positions[i*3+2] += debrisVel[i].z;

        // Slow down
        debrisVel[i].multiplyScalar(0.98);

        // Fade colors
        colors[i*3] *= 0.98;
        colors[i*3+1] *= 0.96;
        colors[i*3+2] *= 0.94;
      }

      debris.geometry.attributes['position'].needsUpdate = true;
      debris.geometry.attributes['color'].needsUpdate = true;
      debrisMat.opacity = 1 - progress;

      requestAnimationFrame(animateDebris);
    };

    animateDebris();
  }

  private triggerExplosion(): void {
    console.log('🔥 EXPLOSION TRIGGERED!');
    this.ngZone.run(() => this.launchPhase.set('FAILURE'));
    this.triggerShake('heavy');
    this.chromaticAberration.set(true);

    // Get rocket position BEFORE hiding it
    const explosionPos = this.rocketGroup?.position.clone() || this.launchSitePosition.clone().addScaledVector(this.rocketUpVector, 0.1);

    if (this.rocketGroup) this.rocketGroup.visible = false;
    if (this.exhaustSystem) this.exhaustSystem.points.visible = false;
    if (this.stage2ExhaustSystem) this.stage2ExhaustSystem.points.visible = false;
    this.showLensFlare.set(false);

    // MORE particles, BIGGER, FASTER
    const count = 5000;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      // Start all particles at explosion center
      pos[i*3] = explosionPos.x;
      pos[i*3+1] = explosionPos.y;
      pos[i*3+2] = explosionPos.z;

      // Bright orange/yellow/white colors
      col[i*3] = 1;
      col[i*3+1] = 0.3 + Math.random() * 0.7;
      col[i*3+2] = Math.random() * 0.3;

      // Faster velocities in all directions
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 0.02 + Math.random() * 0.05;
      vel[i*3] = Math.sin(phi) * Math.cos(theta) * speed;
      vel[i*3+1] = Math.sin(phi) * Math.sin(theta) * speed;
      vel[i*3+2] = Math.cos(phi) * speed;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.025,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const explosion = new THREE.Points(geom, mat);
    this.scene.add(explosion);
    this.explosionSystem = { points: explosion, velocities: vel, lifetimes: new Float32Array(count), active: true };

    // Add bright flash light at explosion
    const flash = new THREE.PointLight(0xff6600, 15, 3);
    flash.position.copy(explosionPos);
    this.scene.add(flash);

    // Fade flash
    gsap.to(flash, { intensity: 0, duration: 0.8, onComplete: () => { this.scene.remove(flash); } });

    const animateExplosion = () => {
      if (!this.explosionSystem?.active) return;

      const p = this.explosionSystem.points.geometry.attributes['position'].array as Float32Array;
      const c = this.explosionSystem.points.geometry.attributes['color'].array as Float32Array;
      const v = this.explosionSystem.velocities;

      for (let i = 0; i < p.length / 3; i++) {
        p[i*3] += v[i*3];
        p[i*3+1] += v[i*3+1];
        p[i*3+2] += v[i*3+2];
        // Slow down particles
        v[i*3] *= 0.98;
        v[i*3+1] *= 0.98;
        v[i*3+2] *= 0.98;
        // Fade colors
        c[i*3+1] *= 0.97;
        c[i*3+2] *= 0.95;
      }

      this.explosionSystem.points.geometry.attributes['position'].needsUpdate = true;
      this.explosionSystem.points.geometry.attributes['color'].needsUpdate = true;
      (this.explosionSystem.points.material as THREE.PointsMaterial).opacity *= 0.985;

      if ((this.explosionSystem.points.material as THREE.PointsMaterial).opacity > 0.05) {
        requestAnimationFrame(animateExplosion);
      }
    };

    animateExplosion();

    setTimeout(() => {
      this.missionCompleted.emit({ success: false, missionId: this.currentMission()?.missionId });
    }, 2000);
  }

  private triggerShake(intensity: 'light' | 'medium' | 'heavy'): void {
    // Set camera shake intensity (applied in render loop, not CSS)
    const intensityMap = { light: 0.003, medium: 0.006, heavy: 0.012 };
    this.cameraShakeIntensity = intensityMap[intensity];
    this.shakeIntensity.set(intensity); // Keep signal for any other uses
    setTimeout(() => this.shakeIntensity.set('none'), intensity === 'heavy' ? 600 : intensity === 'medium' ? 500 : 400);
  }

  private applyCameraShake(): void {
    if (this.cameraShakeIntensity > 0.0001) {
      // Apply random offset to camera
      const shakeX = (Math.random() - 0.5) * this.cameraShakeIntensity;
      const shakeY = (Math.random() - 0.5) * this.cameraShakeIntensity;
      const shakeZ = (Math.random() - 0.5) * this.cameraShakeIntensity * 0.5;

      this.camera.position.x += shakeX;
      this.camera.position.y += shakeY;
      this.camera.position.z += shakeZ;

      // Decay shake over time
      this.cameraShakeIntensity *= this.cameraShakeDecay;
    }
  }

  private showEventAnnouncement(text: string): void {
    this.ngZone.run(() => {
      this.eventAnnouncement.set(text);
    });
    // Auto-hide after 2.5 seconds
    setTimeout(() => {
      this.ngZone.run(() => {
        this.eventAnnouncement.set(null);
      });
    }, 2500);
  }

  private startAnomalySequence(): void {
    // Show warning overlay
    this.ngZone.run(() => {
      this.anomalyWarning.set(true);
      this.anomalyMode.set(true);
    });

    // Start rocket tumbling
    if (this.rocketGroup) {
      const tumble = () => {
        if (!this.rocketGroup || !this.anomalyMode()) return;
        this.rocketGroup.rotateX(0.03 + Math.random() * 0.02);
        this.rocketGroup.rotateZ(0.02 + Math.random() * 0.015);
        this.rocketGroup.rotateY(0.01 + Math.random() * 0.01);
        requestAnimationFrame(tumble);
      };
      tumble();
    }

    // Flicker engines randomly
    const flickerEngines = setInterval(() => {
      if (!this.anomalyMode()) {
        clearInterval(flickerEngines);
        return;
      }
      const randomEngines = Array(9).fill(false).map(() => Math.random() > 0.5);
      this.ngZone.run(() => {
        this.engineStatus.set(randomEngines);
        this.telemetry.update(t => ({
          ...t,
          throttle: Math.floor(Math.random() * 60 + 20),
          gForce: 0.5 + Math.random() * 2
        }));
      });
    }, 150);

    // Shake camera
    this.triggerShake('heavy');
  }

  private updateParticleSystems(ft: number): void {
    if (this.exhaustSystem?.active && this.rocketGroup) {
      const p = this.exhaustSystem.points.geometry.attributes['position'].array as Float32Array;
      const c = this.exhaustSystem.points.geometry.attributes['color'].array as Float32Array;
      const v = this.exhaustSystem.velocities;
      const rp = this.rocketGroup.position.clone();

      // Get rocket's ACTUAL current "down" direction from its quaternion
      const downDir = new THREE.Vector3(0, -1, 0);
      downDir.applyQuaternion(this.rocketGroup.quaternion);
      downDir.normalize();

      for (let i = 0; i < p.length / 3; i++) {
        // Move particles in rocket's current down direction
        p[i*3] += v[i*3] + downDir.x * 0.015;
        p[i*3+1] += v[i*3+1] + downDir.y * 0.015;
        p[i*3+2] += v[i*3+2] + downDir.z * 0.015;

        const dx = p[i*3] - rp.x;
        const dy = p[i*3+1] - rp.y;
        const dz = p[i*3+2] - rp.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

        // Color fade based on distance
        c[i*3] = Math.max(0.3, 1 - dist * 2);
        c[i*3+1] = Math.max(0, 0.5 - dist * 1.5);
        c[i*3+2] = 0;

        if (dist > 0.15) {
          // Respawn at engine position
          p[i*3] = rp.x + downDir.x * 0.003 + (Math.random() - 0.5) * 0.01;
          p[i*3+1] = rp.y + downDir.y * 0.003 + (Math.random() - 0.5) * 0.01;
          p[i*3+2] = rp.z + downDir.z * 0.003 + (Math.random() - 0.5) * 0.01;
          c[i*3] = 1;
          c[i*3+1] = 0.5 + Math.random() * 0.3;
        }
      }

      this.exhaustSystem.points.geometry.attributes['position'].needsUpdate = true;
      this.exhaustSystem.points.geometry.attributes['color'].needsUpdate = true;
    }

    if (this.stage2ExhaustSystem?.active && this.rocketGroup && this.rocketParts) {
      const p = this.stage2ExhaustSystem.points.geometry.attributes['position'].array as Float32Array;
      const c = this.stage2ExhaustSystem.points.geometry.attributes['color'].array as Float32Array;
      const v = this.stage2ExhaustSystem.velocities;

      // Get stage2 ENGINE world position
      const engineWorldPos = new THREE.Vector3();
      this.rocketParts.stage2Engine.getWorldPosition(engineWorldPos);

      // Get rocket's ACTUAL current "down" direction from its quaternion
      // The rocket's local -Y axis is where exhaust goes
      const downDir = new THREE.Vector3(0, -1, 0);
      downDir.applyQuaternion(this.rocketGroup.quaternion);
      downDir.normalize();

      for (let i = 0; i < p.length / 3; i++) {
        // Move particles in rocket's current down direction
        p[i*3] += v[i*3] + downDir.x * 0.015;
        p[i*3+1] += v[i*3+1] + downDir.y * 0.015;
        p[i*3+2] += v[i*3+2] + downDir.z * 0.015;

        const dx = p[i*3] - engineWorldPos.x;
        const dy = p[i*3+1] - engineWorldPos.y;
        const dz = p[i*3+2] - engineWorldPos.z;
        const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);

        c[i*3] = Math.max(0.2, 1 - dist * 2.5);
        c[i*3+1] = Math.max(0, 0.5 - dist * 2);

        // Respawn particles at engine nozzle
        if (dist > 0.15) {
          p[i*3] = engineWorldPos.x + downDir.x * 0.003 + (Math.random() - 0.5) * 0.006;
          p[i*3+1] = engineWorldPos.y + downDir.y * 0.003 + (Math.random() - 0.5) * 0.006;
          p[i*3+2] = engineWorldPos.z + downDir.z * 0.003 + (Math.random() - 0.5) * 0.006;
          c[i*3] = 1;
          c[i*3+1] = 0.5 + Math.random() * 0.4;
        }
      }

      this.stage2ExhaustSystem.points.geometry.attributes['position'].needsUpdate = true;
      this.stage2ExhaustSystem.points.geometry.attributes['color'].needsUpdate = true;
    }

    if (this.smokeSystem?.active && ft < 25) {
      const p = this.smokeSystem.points.geometry.attributes['position'].array as Float32Array;
      const c = this.smokeSystem.points.geometry.attributes['color'].array as Float32Array;
      const v = this.smokeSystem.velocities;
      const l = this.smokeSystem.lifetimes;

      for (let i = 0; i < p.length / 3; i++) {
        l[i] += 0.008;
        p[i*3] += v[i*3];
        p[i*3+1] += v[i*3+1] + 0.00015;
        p[i*3+2] += v[i*3+2];

        const fade = Math.max(0, 1 - l[i]);
        c[i*3] = 0.7 * fade;
        c[i*3+1] = 0.7 * fade;
        c[i*3+2] = 0.7 * fade;

        if (l[i] > 1) {
          l[i] = 0;
          p[i*3] = this.launchSitePosition.x + (Math.random() - 0.5) * 0.015;
          p[i*3+1] = this.launchSitePosition.y + (Math.random() - 0.5) * 0.015;
          p[i*3+2] = this.launchSitePosition.z + (Math.random() - 0.5) * 0.015;
        }
      }

      this.smokeSystem.points.geometry.attributes['position'].needsUpdate = true;
      this.smokeSystem.points.geometry.attributes['color'].needsUpdate = true;
    }
  }

  private updateCameraTracking(ft: number): void {
    if (!this.rocketGroup) return;

    const currentPhase = this.launchPhase();
    const moonPhases = ['MOON_COAST', 'LOI', 'DEORBIT', 'BELLY_FLOP', 'TERMINAL', 'HOVER', 'TOUCHDOWN', 'LANDED'];
    const isMoonPhase = this.selectedScenario() === 'MOON' && moonPhases.includes(currentPhase);

    const rocketPos = this.rocketGroup.position.clone();

    // Get rocket's current "up" direction (where nose points)
    const rocketUp = new THREE.Vector3(0, 1, 0);
    rocketUp.applyQuaternion(this.rocketGroup.quaternion);

    // Look at the MIDDLE of the rocket, not the base (engines)
    // Offset up along rocket's axis to center of body
    const rocketCenter = rocketPos.clone().addScaledVector(rocketUp, 0.025);

    // ═══════════════════════════════════════════════════════════════════════
    // CAMERA POSITIONING
    // ═══════════════════════════════════════════════════════════════════════

    // Camera offset changes based on phase
    let camDistance = 0.05;   // Side distance
    let camHeight = 0.04;     // Height ABOVE rocket

    if (isMoonPhase) {
      // Moon phases need larger camera distance to see the rocket near the moon
      camDistance = 0.15;
      camHeight = 0.1;

      // Even closer for landing phases
      if (['TERMINAL', 'HOVER', 'TOUCHDOWN', 'LANDED'].includes(currentPhase)) {
        camDistance = 0.08;
        camHeight = 0.05;
      }
    } else if (ft > 60) {
      camDistance = 0.05 + (ft - 60) * 0.0008;
      camHeight = 0.04 + (ft - 60) * 0.0006;
    }

    // Sideways vector (perpendicular to rocket's up)
    const sideways = new THREE.Vector3().crossVectors(rocketUp, new THREE.Vector3(0, 1, 0));
    if (sideways.length() < 0.1) {
      sideways.crossVectors(rocketUp, new THREE.Vector3(1, 0, 0));
    }
    sideways.normalize();

    // Camera position: AHEAD of rocket + to the SIDE
    const targetCamPos = rocketPos.clone()
      .addScaledVector(rocketUp, camHeight)       // AHEAD of rocket
      .addScaledVector(sideways, camDistance);    // To the side

    if (this.cameraTrackingMode() === 'AUTO') {
      // AUTO MODE: Camera follows automatically, looks at rocket center
      this.camera.position.lerp(targetCamPos, 0.03);
      this.controls.target.lerp(rocketCenter, 0.05);
      this.controls.update();
    } else {
      // FREE MODE: Camera tracks rocket but user can move/zoom freely
      this.controls.target.lerp(rocketCenter, 0.03);
      this.controls.update();
    }

    // Update lens flare position - follow the ACTIVE engine
    if (this.showLensFlare() && this.rocketGroup && this.rocketParts) {
      let engineWorldPos: THREE.Vector3;

      if (this.stage2EngineActive()) {
        // Stage 2 active - get stage 2 engine world position
        engineWorldPos = new THREE.Vector3();
        this.rocketParts.stage2Engine.getWorldPosition(engineWorldPos);
      } else {
        // Stage 1 active - use rocket group position with engine offset
        const rocketDown = new THREE.Vector3(0, -1, 0);
        rocketDown.applyQuaternion(this.rocketGroup.quaternion);
        engineWorldPos = rocketPos.clone().addScaledVector(rocketDown, 0.005);
      }

      const screenPos = engineWorldPos.project(this.camera);
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.lensFlarePosition.set({
        x: (screenPos.x + 1) * w / 2,
        y: (-screenPos.y + 1) * h / 2
      });
    }
  }
}
