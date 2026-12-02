import * as THREE from 'three';

// ╔══════════════════════════════════════════════════════════════════════════════════════╗
// ║  📹 PICTURE-IN-PICTURE (PiP) CAMERA SYSTEM - SIMPLIFIED & WORKING                    ║
// ╚══════════════════════════════════════════════════════════════════════════════════════╝

export type PiPPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export type AllPhases = 
  | 'PRE_LAUNCH' | 'COUNTDOWN' | 'IGNITION' | 'LIFTOFF' | 'ASCENT' | 'MAX_Q' 
  | 'MECO' | 'STAGE_SEP' | 'SES1' | 'FAIRING_SEP' | 'COAST' | 'SES2' | 'SECO' 
  | 'DEPLOY' | 'SUCCESS' | 'FAILURE' | 'SCRUBBED'
  | 'TLI' | 'MOON_COAST' | 'LOI' | 'DEORBIT' | 'POWERED_DESCENT' 
  | 'BELLY_FLOP' | 'TERMINAL' | 'HOVER' | 'TOUCHDOWN' | 'LANDED';

export interface PiPCameraConfig {
  id: string;
  label: string;
  position: PiPPosition;
  getPosition: (context: PiPContext) => THREE.Vector3;
  getTarget: (context: PiPContext) => THREE.Vector3;
}

export interface PiPWindow {
  id: string;
  config: PiPCameraConfig;
  camera: THREE.PerspectiveCamera;
  visible: boolean;
  expanded: boolean;
  position: PiPPosition;
}

export interface PiPContext {
  rocketPosition: THREE.Vector3;
  rocketUpVector: THREE.Vector3;
  launchSitePosition: THREE.Vector3;
  earthCenter: THREE.Vector3;
  moonPosition?: THREE.Vector3;
  landerPosition?: THREE.Vector3;
  stage1Position?: THREE.Vector3;
}

export interface PiPSystemConfig {
  containerWidth: number;
  containerHeight: number;
  pipWidth: number;
  pipHeight: number;
}

// ═══════════════════════════════════════════════════════════════════════════════════════
// 📹 CAMERA PRESETS - Simple functions that return positions
// ═══════════════════════════════════════════════════════════════════════════════════════

const CAMERAS = {
  // Standard launch cameras
  GROUND_UP: {
    id: 'ground_up',
    label: 'GROUND CAM',
    position: 'bottom-left' as PiPPosition,
    getPosition: (ctx: PiPContext) => ctx.launchSitePosition.clone().multiplyScalar(1.002).add(new THREE.Vector3(0.01, 0.005, 0.01)),
    getTarget: (ctx: PiPContext) => ctx.rocketPosition.clone()
  },
  
  ENGINE_CAM: {
    id: 'engine',
    label: 'ENGINE CAM',
    position: 'bottom-right' as PiPPosition,
    getPosition: (ctx: PiPContext) => ctx.rocketPosition.clone().addScaledVector(ctx.rocketUpVector, -0.02).add(new THREE.Vector3(0.005, 0, 0.005)),
    getTarget: (ctx: PiPContext) => ctx.rocketPosition.clone().addScaledVector(ctx.rocketUpVector, -0.05)
  },
  
  CHASE_CAM: {
    id: 'chase',
    label: 'CHASE CAM', 
    position: 'bottom-left' as PiPPosition,
    getPosition: (ctx: PiPContext) => ctx.rocketPosition.clone().addScaledVector(ctx.rocketUpVector, -0.03).add(new THREE.Vector3(0.02, 0.01, 0.02)),
    getTarget: (ctx: PiPContext) => ctx.rocketPosition.clone()
  },
  
  WIDE_SHOT: {
    id: 'wide',
    label: 'WIDE SHOT',
    position: 'top-left' as PiPPosition,
    getPosition: (ctx: PiPContext) => ctx.rocketPosition.clone().add(new THREE.Vector3(0.08, 0.04, 0.08)),
    getTarget: (ctx: PiPContext) => ctx.rocketPosition.clone()
  },
  
  BOOSTER_CAM: {
    id: 'booster',
    label: 'BOOSTER CAM',
    position: 'bottom-left' as PiPPosition,
    getPosition: (ctx: PiPContext) => (ctx.stage1Position || ctx.rocketPosition).clone().add(new THREE.Vector3(0.02, 0.01, 0.02)),
    getTarget: (ctx: PiPContext) => ctx.stage1Position || ctx.rocketPosition
  },
  
  // Stage 2 looking DOWN (SpaceX style)
  STAGE2_DOWN: {
    id: 'stage2_down',
    label: 'S2 DOWN CAM',
    position: 'bottom-right' as PiPPosition,
    getPosition: (ctx: PiPContext) => ctx.rocketPosition.clone().addScaledVector(ctx.rocketUpVector, 0.01).add(new THREE.Vector3(0.003, 0, 0.003)),
    getTarget: (ctx: PiPContext) => ctx.rocketPosition.clone().addScaledVector(ctx.rocketUpVector, -0.08)
  },
  
  // Stage 1 looking UP at separating Stage 2
  STAGE1_UP: {
    id: 'stage1_up',
    label: 'S1 UP CAM',
    position: 'top-left' as PiPPosition,
    getPosition: (ctx: PiPContext) => {
      const s1Pos = ctx.stage1Position || ctx.rocketPosition.clone().addScaledVector(ctx.rocketUpVector, -0.02);
      return s1Pos.clone().add(new THREE.Vector3(0.003, 0, 0.003));
    },
    getTarget: (ctx: PiPContext) => ctx.rocketPosition.clone().addScaledVector(ctx.rocketUpVector, 0.02)
  },
  
  // Moon mission cameras - use FIXED positions relative to moon
  EARTH_VIEW: {
    id: 'earth_view',
    label: 'EARTH VIEW',
    position: 'top-left' as PiPPosition,
    getPosition: (ctx: PiPContext) => new THREE.Vector3(0, 0.8, 2.5),
    getTarget: (ctx: PiPContext) => ctx.earthCenter
  },
  
  MOON_CAM: {
    id: 'moon_cam',
    label: 'MOON CAM',
    position: 'top-right' as PiPPosition,
    getPosition: (ctx: PiPContext) => (ctx.moonPosition || new THREE.Vector3(3.5, 0.3, 0.5)).clone().add(new THREE.Vector3(0.4, 0.2, 0.4)),
    getTarget: (ctx: PiPContext) => ctx.moonPosition || new THREE.Vector3(3.5, 0.3, 0.5)
  },
  
  SURFACE_CAM: {
    id: 'surface',
    label: 'SURFACE CAM',
    position: 'bottom-left' as PiPPosition,
    getPosition: (ctx: PiPContext) => {
      const moonPos = ctx.moonPosition || new THREE.Vector3(3.5, 0.3, 0.5);
      return moonPos.clone().add(new THREE.Vector3(0.04, 0.27 + 0.01, 0.04));
    },
    getTarget: (ctx: PiPContext) => ctx.landerPosition || ctx.rocketPosition
  },
  
  LANDER_POV: {
    id: 'lander_pov',
    label: 'LANDER POV',
    position: 'bottom-right' as PiPPosition,
    getPosition: (ctx: PiPContext) => {
      const landerPos = ctx.landerPosition || ctx.rocketPosition;
      return landerPos.clone().add(new THREE.Vector3(0.005, 0.005, 0.005));
    },
    getTarget: (ctx: PiPContext) => ctx.moonPosition || new THREE.Vector3(3.5, 0.3, 0.5)
  }
};

// ═══════════════════════════════════════════════════════════════════════════════════════
// 🎬 PHASE TO CAMERA MAPPING - Which cameras show for which phases
// ═══════════════════════════════════════════════════════════════════════════════════════

const PHASE_CAMERAS: Partial<Record<AllPhases, PiPCameraConfig[]>> = {
  // LIFTOFF - Ground view only
  LIFTOFF: [CAMERAS.GROUND_UP],
  
  // ASCENT - Ground + Engine
  ASCENT: [CAMERAS.GROUND_UP, CAMERAS.ENGINE_CAM],
  
  // MAX_Q - Chase + Engine  
  MAX_Q: [CAMERAS.CHASE_CAM, CAMERAS.ENGINE_CAM],
  
  // MECO - Chase + S2 Down
  MECO: [CAMERAS.CHASE_CAM, CAMERAS.STAGE2_DOWN],
  
  // STAGE_SEP - THE MONEY SHOT! S1 looking up + S2 looking down + Wide + Booster
  STAGE_SEP: [CAMERAS.STAGE1_UP, CAMERAS.STAGE2_DOWN, CAMERAS.WIDE_SHOT, CAMERAS.BOOSTER_CAM],
  
  // SES1 - Chase + S2 Down (see booster falling away)
  SES1: [CAMERAS.CHASE_CAM, CAMERAS.STAGE2_DOWN, CAMERAS.BOOSTER_CAM],
  
  // FAIRING_SEP - Wide + Chase
  FAIRING_SEP: [CAMERAS.WIDE_SHOT, CAMERAS.CHASE_CAM],
  
  // Moon-specific phases
  TLI: [CAMERAS.EARTH_VIEW, CAMERAS.ENGINE_CAM, CAMERAS.MOON_CAM],
  
  MOON_COAST: [CAMERAS.EARTH_VIEW, CAMERAS.MOON_CAM],
  
  LOI: [CAMERAS.MOON_CAM, CAMERAS.EARTH_VIEW],
  
  DEORBIT: [CAMERAS.MOON_CAM, CAMERAS.SURFACE_CAM],
  
  BELLY_FLOP: [CAMERAS.EARTH_VIEW, CAMERAS.MOON_CAM, CAMERAS.SURFACE_CAM, CAMERAS.LANDER_POV],
  
  TERMINAL: [CAMERAS.EARTH_VIEW, CAMERAS.MOON_CAM, CAMERAS.SURFACE_CAM, CAMERAS.LANDER_POV],
  
  HOVER: [CAMERAS.SURFACE_CAM, CAMERAS.LANDER_POV],
  
  TOUCHDOWN: [CAMERAS.EARTH_VIEW, CAMERAS.MOON_CAM, CAMERAS.SURFACE_CAM, CAMERAS.LANDER_POV],
  
  LANDED: [CAMERAS.SURFACE_CAM, CAMERAS.EARTH_VIEW]
};

// Moon-specific phases that require moon context
const MOON_PHASES: AllPhases[] = ['TLI', 'MOON_COAST', 'LOI', 'DEORBIT', 'BELLY_FLOP', 'TERMINAL', 'HOVER', 'TOUCHDOWN', 'LANDED'];

// ═══════════════════════════════════════════════════════════════════════════════════════
// 🎥 PIP SYSTEM CLASS
// ═══════════════════════════════════════════════════════════════════════════════════════

export class PiPSystem {
  private scene: THREE.Scene;
  private config: PiPSystemConfig;
  
  public windows: Map<string, PiPWindow> = new Map();
  public activeWindows: PiPWindow[] = [];
  public currentPhase: AllPhases = 'PRE_LAUNCH';
  public context: PiPContext;
  public isMoonScenario = false;
  
  // Drag state
  private draggingWindow: string | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragWindowStartX = 0;
  private dragWindowStartY = 0;
  public customPositions: Map<string, { x: number; y: number }> = new Map();
  
  // Callbacks
  public onWindowsChanged?: (windows: PiPWindow[]) => void;
  public onSwapRequested?: (windowId: string) => void;
  public onFullscreenPeek?: (windowId: string, active: boolean) => void;
  
  constructor(scene: THREE.Scene, mainCamera: THREE.PerspectiveCamera, config: Partial<PiPSystemConfig> = {}) {
    this.scene = scene;
    this.config = {
      containerWidth: config.containerWidth ?? window.innerWidth,
      containerHeight: config.containerHeight ?? window.innerHeight,
      pipWidth: config.pipWidth ?? 280,
      pipHeight: config.pipHeight ?? 160
    };
    
    this.context = {
      rocketPosition: new THREE.Vector3(),
      rocketUpVector: new THREE.Vector3(0, 1, 0),
      launchSitePosition: new THREE.Vector3(),
      earthCenter: new THREE.Vector3(0, 0, 0)
    };
  }
  
  // ═══════════════════════════════════════════════════════════════════════════
  // 🔄 PHASE MANAGEMENT
  // ═══════════════════════════════════════════════════════════════════════════
  
  public setPhase(phase: AllPhases, isMoonScenario: boolean = false): void {
    // Don't update if same phase
    if (this.currentPhase === phase && this.isMoonScenario === isMoonScenario) return;
    
    this.currentPhase = phase;
    this.isMoonScenario = isMoonScenario;
    
    // Get cameras for this phase
    let cameras = PHASE_CAMERAS[phase];
    
    // If it's a moon phase but not moon scenario, don't show moon cameras
    if (MOON_PHASES.includes(phase) && !isMoonScenario) {
      cameras = undefined;
    }
    
    // Clear existing and create new windows
    this.clearAllWindows();
    
    if (cameras && cameras.length > 0) {
      cameras.forEach(camConfig => this.createWindow(camConfig));
    }
    
    this.notifyWindowsChanged();
  }
  
  // ═══════════════════════════════════════════════════════════════════════════
  // 🪟 WINDOW MANAGEMENT
  // ═══════════════════════════════════════════════════════════════════════════
  
  private createWindow(config: PiPCameraConfig): PiPWindow {
    const camera = new THREE.PerspectiveCamera(50, 16/9, 0.01, 1000);
    
    const window: PiPWindow = {
      id: config.id,
      config,
      camera,
      visible: true,
      expanded: false,
      position: config.position
    };
    
    this.windows.set(config.id, window);
    this.activeWindows.push(window);
    this.updateWindowCamera(window);
    
    return window;
  }
  
  public clearAllWindows(): void {
    this.windows.clear();
    this.activeWindows = [];
  }
  
  public dismissWindow(windowId: string): void {
    this.windows.delete(windowId);
    this.activeWindows = this.activeWindows.filter(w => w.id !== windowId);
    this.notifyWindowsChanged();
  }
  
  public toggleWindowExpanded(windowId: string): void {
    const window = this.windows.get(windowId);
    if (window) {
      window.expanded = !window.expanded;
      this.notifyWindowsChanged();
    }
  }
  
  // ═══════════════════════════════════════════════════════════════════════════
  // 🎥 CAMERA UPDATES
  // ═══════════════════════════════════════════════════════════════════════════
  
  public updateContext(context: Partial<PiPContext>): void {
    Object.assign(this.context, context);
  }
  
  public update(): void {
    this.activeWindows.forEach(window => this.updateWindowCamera(window));
  }
  
  private updateWindowCamera(window: PiPWindow): void {
    try {
      const pos = window.config.getPosition(this.context);
      const target = window.config.getTarget(this.context);
      
      if (pos && target) {
        window.camera.position.copy(pos);
        window.camera.lookAt(target);
      }
    } catch (e) {
      // Silently handle missing context
    }
  }
  
  // ═══════════════════════════════════════════════════════════════════════════
  // 🖱️ INTERACTION HANDLERS
  // ═══════════════════════════════════════════════════════════════════════════
  
  public handleClick(windowId: string): void {
    // Only trigger click if not dragging
    if (!this.draggingWindow) {
      this.onSwapRequested?.(windowId);
    }
  }
  
  public handleDoubleClick(windowId: string): void {
    this.toggleWindowExpanded(windowId);
  }
  
  public handleMouseDown(windowId: string, x: number, y: number): void {
    this.draggingWindow = windowId;
    this.dragStartX = x;
    this.dragStartY = y;
    
    // Get current position
    const customPos = this.customPositions.get(windowId);
    const window = this.windows.get(windowId);
    if (window) {
      const layout = this.getBaseLayout(window);
      this.dragWindowStartX = customPos?.x ?? layout.x;
      this.dragWindowStartY = customPos?.y ?? layout.y;
    }
  }
  
  public handleMouseMove(x: number, y: number): void {
    if (this.draggingWindow) {
      const dx = x - this.dragStartX;
      const dy = y - this.dragStartY;
      
      // Set new position
      const newX = Math.max(0, Math.min(this.config.containerWidth - this.config.pipWidth, this.dragWindowStartX + dx));
      const newY = Math.max(0, Math.min(this.config.containerHeight - this.config.pipHeight, this.dragWindowStartY + dy));
      
      this.customPositions.set(this.draggingWindow, { x: newX, y: newY });
      this.notifyWindowsChanged();
    }
  }
  
  public handleMouseUp(windowId: string): void {
    this.draggingWindow = null;
  }
  
  public isDragging(): boolean {
    return this.draggingWindow !== null;
  }
  
  // ═══════════════════════════════════════════════════════════════════════════
  // 📐 LAYOUT - Positions based on how many windows and their assigned corners
  // ═══════════════════════════════════════════════════════════════════════════
  
  private getBaseLayout(window: PiPWindow): { x: number; y: number; width: number; height: number } {
    const padding = 20;
    const bottomOffset = 140; // Space for telemetry HUD
    const topOffset = 80; // Space for top bar
    const sideOffset = 250; // Space for side panels
    
    const width = window.expanded ? this.config.pipWidth * 1.5 : this.config.pipWidth;
    const height = window.expanded ? this.config.pipHeight * 1.5 : this.config.pipHeight;
    
    let x = padding + sideOffset;
    let y = topOffset + padding;
    
    // Position based on corner assignment
    switch (window.position) {
      case 'top-left':
        x = sideOffset + padding;
        y = topOffset + padding;
        break;
      case 'top-right':
        x = this.config.containerWidth - sideOffset - width - padding;
        y = topOffset + padding;
        break;
      case 'bottom-left':
        x = sideOffset + padding;
        y = this.config.containerHeight - bottomOffset - height - padding;
        break;
      case 'bottom-right':
        x = this.config.containerWidth - sideOffset - width - padding;
        y = this.config.containerHeight - bottomOffset - height - padding;
        break;
    }
    
    return { x, y, width, height };
  }
  
  public getWindowLayout(window: PiPWindow, index?: number): { x: number; y: number; width: number; height: number } {
    const baseLayout = this.getBaseLayout(window);
    
    // Check for custom position (from dragging)
    const customPos = this.customPositions.get(window.id);
    if (customPos) {
      return {
        x: customPos.x,
        y: customPos.y,
        width: baseLayout.width,
        height: baseLayout.height
      };
    }
    
    return baseLayout;
  }
  
  // ═══════════════════════════════════════════════════════════════════════════
  // 🔔 NOTIFICATIONS & GETTERS
  // ═══════════════════════════════════════════════════════════════════════════
  
  private notifyWindowsChanged(): void {
    this.onWindowsChanged?.(this.activeWindows);
  }
  
  public getActiveWindows(): PiPWindow[] {
    return this.activeWindows;
  }
  
  public getWindowById(id: string): PiPWindow | undefined {
    return this.windows.get(id);
  }
  
  public dispose(): void {
    this.clearAllWindows();
  }
  
  public updateConfig(config: Partial<PiPSystemConfig>): void {
    Object.assign(this.config, config);
  }
}
