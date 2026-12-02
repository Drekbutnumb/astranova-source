// ==================== ALL MODELS ====================

export type Status = 'READY' | 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE' | 'PLANNED' | 'SUCCESS' | 'FAIL' | 'SCHEDULED' | 'SCRUBBED' | 'RETIRED' | 'INTEGRATION' | 'OPERATIONAL' | 'CONSTRUCTION' | 'DECOMMISSIONED';

export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL' | 'EMERGENCY';
export type AlertStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED' | 'DISMISSED';
export type AlertType = 'PAD_CONFLICT' | 'ROCKET_UNAVAILABLE' | 'SCHEDULE_OVERLAP' | 'MAINTENANCE_DUE' | 'CAPACITY_WARNING' | 'DEADLINE_APPROACHING' | 'SYSTEM_WARNING' | 'WEATHER_ALERT';

export interface LaunchSite {
  id?: number;
  name: string;
  code: string;
  location?: string;
  country?: string;
  timezone?: string;
  latitude?: number;
  longitude?: number;
  status?: Status;
  padsCount?: number;
  activePads?: number;
  activeRockets?: number;
  upcomingMissions?: number;
}

export interface Pad {
  id?: number;
  name: string;
  code: string;
  siteId?: number;
  launchSiteId?: number;
  site?: LaunchSite;
  launchSite?: LaunchSite;
  status?: Status;
}

export interface Rocket {
  id?: number;
  name: string;
  code: string;
  capacityKg?: number;
  homeSiteId?: number;
  homeSite?: LaunchSite;
  status?: 'RETIRED' | 'READY' | 'INTEGRATION';
  maxPayloadSSO?: number;
  maxPayloadLEO?: number;
  fairingVolumeM3?: number;
}

export type OrbitType = 'LEO' | 'SSO' | 'MEO' | 'GTO' | 'GEO';

export interface Satellite {
  id?: number;
  name: string;
  code?: string;
  customer?: string;
  massKg?: number;
  orbitType?: OrbitType;
  targetOrbit?: OrbitType;
  status?: Status;
  heightM?: number;
  widthM?: number;
  depthM?: number;
  createdDate?: string;
  lastModifiedDate?: string;
}

// Orbit configuration for 3D visualization
export interface OrbitConfig {
  type: OrbitType;
  name: string;
  altitudeKm: number;       // Altitude in km
  color: number;            // THREE.js color hex
  inclination: number;      // Orbital inclination in degrees
  period: number;           // Orbital period in minutes
  description: string;
}

export const ORBIT_CONFIGS: Record<OrbitType, OrbitConfig> = {
  LEO: {
    type: 'LEO',
    name: 'Low Earth Orbit',
    altitudeKm: 400,
    color: 0x00ff88,
    inclination: 51.6,
    period: 92,
    description: '160-2,000 km altitude'
  },
  SSO: {
    type: 'SSO',
    name: 'Sun-Synchronous Orbit',
    altitudeKm: 700,
    color: 0xffaa00,
    inclination: 98.0,
    period: 99,
    description: '600-800 km, polar orbit'
  },
  MEO: {
    type: 'MEO',
    name: 'Medium Earth Orbit',
    altitudeKm: 20200,
    color: 0x00aaff,
    inclination: 55.0,
    period: 720,
    description: '2,000-35,786 km (GPS/Navigation)'
  },
  GTO: {
    type: 'GTO',
    name: 'Geostationary Transfer Orbit',
    altitudeKm: 35786,
    color: 0xff00ff,
    inclination: 28.5,
    period: 630,
    description: 'Elliptical transfer to GEO'
  },
  GEO: {
    type: 'GEO',
    name: 'Geostationary Orbit',
    altitudeKm: 35786,
    color: 0xff4444,
    inclination: 0,
    period: 1436,
    description: '35,786 km, stationary above equator'
  }
};

export interface Mission {
  id?: number;
  name?: string;
  missionName?: string;
  code?: string;
  status?: Status;
  launchDate?: string;
  windowStart?: string;
  windowEnd?: string;
  rocketId?: number;
  rocket?: Rocket;
  rocketName?: string;
  padId?: number;
  pad?: Pad;
  padCode?: string;
  satelliteIds?: number[];
  satellites?: Satellite[];
  orbit?: string;
  orbitType?: string;
  primaryOrbitType?: string;
  payloadMass?: number;
  totalPayloadMass?: number;
  customer?: string;
  constraints?: string;
  createdAt?: string;
  updatedAt?: string;
  createdDate?: string;
  lastModifiedDate?: string;
}

// ==================== ALERTS ====================

export interface Alert {
  id?: number;
  title: string;
  message: string;
  severity: AlertSeverity;
  type: AlertType;
  status: AlertStatus;
  missionId?: number;
  padId?: number;
  rocketId?: number;
  createdDate?: string;
  resolvedDate?: string;
  resolvedBy?: string;
}

// ==================== ACTIVITY ====================

export interface ActivityEvent {
  id?: number;
  type: string;
  title: string;
  description?: string;
  entityType?: string;
  entityId?: number;
  entityName?: string;
  performedBy?: string;
  createdDate?: string;
  icon?: string;
  color?: string;
}

// ==================== COMMAND CENTER ====================

export interface CommandCenterData {
  // Mission Stats
  totalMissions: number;
  activeMissions: number;
  scheduledMissions: number;
  completedMissions: number;
  failedMissions: number;
  plannedMissions: number;
  scrubbedMissions: number;
  
  // Success Metrics
  successRate: number;
  onTimeRate: number;
  totalLaunchesThisMonth: number;
  totalLaunchesThisYear: number;
  
  // Resource Stats
  totalRockets: number;
  rocketsReady: number;
  rocketsIntegration: number;
  rocketsRetired: number;
  totalPads: number;
  padsActive: number;
  padsMaintenance: number;
  totalSatellites: number;
  satellitesAwaiting: number;
  satellitesDeployed: number;
  totalLaunchSites: number;
  
  // Utilization
  rocketUtilization: number;
  padUtilization: number;
  overallCapacity: number;
  
  // Upcoming
  nextMission?: Mission;
  upcomingMissions: Mission[];
  hoursToNextLaunch: number;
  
  // Active Mission Tracking
  activeMissionStatuses: ActiveMissionStatus[];
  
  // Alerts
  activeAlerts: number;
  criticalAlerts: number;
  warningAlerts: number;
  recentAlerts: Alert[];
  
  // Activity
  recentActivity: ActivityEvent[];
  activityLast24h: number;
  
  // System
  systemStatus: SystemStatus;
  
  // Charts
  missionsByStatus: StatusCount[];
  resourceUtilization: ResourceUtilization[];
  
  // Globe Data
  launchSitesGlobe: LaunchSiteGlobeData[];
  
  // Timestamps
  generatedAt: string;
  serverTime: string;
}

export interface ActiveMissionStatus {
  missionId: number;
  missionCode: string;
  status: string;
  phase: string;
  progressPercent: number;
  windowStart: string;
  windowEnd: string;
  padCode: string;
  rocketName: string;
  secondsRemaining: number;
  countdownDisplay: string;
}

export interface SystemStatus {
  overall: 'NOMINAL' | 'DEGRADED' | 'CRITICAL';
  schedulingOnline: boolean;
  databaseOnline: boolean;
  aiEngineOnline: boolean;
  alertSystemOnline: boolean;
  analyticsOnline: boolean;
  uptimeSeconds: number;
  cpuUsage: number;
  memoryUsage: number;
  activeConnections: number;
}

export interface StatusCount {
  status: string;
  count: number;
  color: string;
}

export interface ResourceUtilization {
  resource: string;
  name: string;
  utilization: number;
  used: number;
  total: number;
}

export interface LaunchSiteGlobeData {
  id: number;
  name: string;
  code: string;
  latitude: number;
  longitude: number;
  status: string;
  activePads: number;
  activeMissions: number;
  timezone?: string;
}

// ==================== SCHEDULING ====================

export interface ScheduleRequest {
  startRange: string;
  endRange: string;
  orbitType: string;
  satelliteIds: number[];
  preferredPadId?: number | null;
  preferredRocketId?: number | null;
  minBufferHours: number;
  maxAttempts: number;
}

export interface ScheduleSuggestion {
  feasible: boolean;
  message: string;
  score?: number;
  suggestedStart?: string;
  suggestedEnd?: string;
  padId?: number;
  padCode?: string;
  rocketId?: number;
  rocketName?: string;
  orbitType?: string;
  metrics?: Record<string, any>;
  reasons?: string[];
  alternatives?: Array<{
    start: string;
    end?: string;
    score: number;
  }>;
}

// ==================== ANALYTICS ====================

export interface KpiData {
  total: number;
  scheduled: number;
  success: number;
  failed: number;
  upcoming: number;
  overlaps: number;
  rocketsReady: number;
  rocketsIntegration: number;
  padsActive: number;
  padsMaintenance: number;
}

export interface AnalyticsData {
  statusDistribution: Array<{ name: string; value: number }>;
  utilization: Array<{ name: string; value: number }>;
  launchCadence: Array<{ month: string; launches: number }>;
}

// ==================== UI ====================

export interface Notification {
  id: number;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  details?: string[];
}

export interface ApiResponse<T> {
  content?: T[];
  items?: T[];
  data?: T | T[];
  totalElements?: number;
  totalPages?: number;
}

// ==================== CONTROL ACTIONS ====================

export interface ControlAction {
  id: string;
  label: string;
  icon: string;
  color: string;
  action: () => void;
  disabled?: boolean;
  requiresConfirmation?: boolean;
}

export interface SystemControl {
  name: string;
  status: 'ON' | 'OFF' | 'STANDBY';
  value?: number;
  min?: number;
  max?: number;
  unit?: string;
}
