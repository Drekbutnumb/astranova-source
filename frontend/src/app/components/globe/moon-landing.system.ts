import * as THREE from 'three';

// ╔══════════════════════════════════════════════════════════════════════════════════════╗
// ║  🌙 MOON LANDING SYSTEM - Starship Lunar Descent Simulation                          ║
// ║  ════════════════════════════════════════════════════════════════════════════════════║
// ║  Features:                                                                            ║
// ║  ✓ 8K Moon textures with craters                                                     ║
// ║  ✓ Starship lander with belly-flop maneuver                                          ║
// ║  ✓ Lunar dust particle system                                                        ║
// ║  ✓ Complete landing sequence (TLI → Touchdown)                                       ║
// ║  ✓ 2.5 minute compressed timeline                                                    ║
// ╚══════════════════════════════════════════════════════════════════════════════════════╝

export type MoonPhase = 
  | 'COUNTDOWN' | 'IGNITION' | 'LIFTOFF' | 'ASCENT' | 'MAX_Q' | 'MECO' | 'STAGE_SEP'
  | 'TLI' | 'MOON_COAST' | 'LOI' | 'DEORBIT' | 'POWERED_DESCENT' 
  | 'BELLY_FLOP' | 'TERMINAL' | 'HOVER' | 'TOUCHDOWN' | 'LANDED';

export interface MoonLandingConfig {
  earthRadius: number;
  moonRadius: number;
  moonDistance: number;
  timeScale: number;
}

export interface ParticleSystem {
  points: THREE.Points;
  velocities: Float32Array;
  lifetimes: Float32Array;
  active: boolean;
}

export interface MoonLandingState {
  phase: MoonPhase;
  missionTime: number;
  altitude: number;
  velocity: number;
  landerFlipped: boolean;
  enginesOn: boolean;
  dustActive: boolean;
}

// Timeline: 2.5 minutes total (150 seconds)
export const MOON_PHASE_TIMELINE: Record<MoonPhase, { start: number; end: number; description: string }> = {
  COUNTDOWN: { start: -30, end: -3, description: 'Final countdown' },
  IGNITION: { start: -3, end: 0, description: 'Engine ignition sequence' },
  LIFTOFF: { start: 0, end: 5, description: 'Vehicle has cleared the tower' },
  ASCENT: { start: 5, end: 15, description: 'Powered ascent' },
  MAX_Q: { start: 15, end: 20, description: 'Maximum dynamic pressure' },
  MECO: { start: 20, end: 25, description: 'Main engine cutoff' },
  STAGE_SEP: { start: 25, end: 30, description: 'Stage separation' },
  TLI: { start: 30, end: 45, description: 'Trans-Lunar Injection burn' },
  MOON_COAST: { start: 45, end: 70, description: 'Coasting to the Moon' },
  LOI: { start: 70, end: 80, description: 'Lunar Orbit Insertion' },
  DEORBIT: { start: 80, end: 90, description: 'Deorbit burn initiated' },
  POWERED_DESCENT: { start: 90, end: 110, description: 'Powered descent to surface' },
  BELLY_FLOP: { start: 110, end: 120, description: 'Flip maneuver!' },
  TERMINAL: { start: 120, end: 135, description: 'Terminal descent' },
  HOVER: { start: 135, end: 145, description: 'Hover and translate' },
  TOUCHDOWN: { start: 145, end: 148, description: 'Touchdown!' },
  LANDED: { start: 148, end: 999, description: 'The Eagle has landed!' }
};

export class MoonLandingSystem {
  private scene: THREE.Scene;
  private config: MoonLandingConfig;
  
  // 3D Objects
  public moonGroup: THREE.Group;
  public moonSurface?: THREE.Mesh;
  public lunarTerrain?: THREE.Group;
  public starshipLander?: THREE.Group;
  public dustSystem?: ParticleSystem;
  
  // State
  public state: MoonLandingState = {
    phase: 'COUNTDOWN',
    missionTime: -30,
    altitude: 0,
    velocity: 0,
    landerFlipped: false,
    enginesOn: false,
    dustActive: false
  };
  
  // Animation
  private landerStartPosition = new THREE.Vector3();
  private landerTargetPosition = new THREE.Vector3();
  
  constructor(scene: THREE.Scene, config: Partial<MoonLandingConfig> = {}) {
    this.scene = scene;
    this.config = {
      earthRadius: config.earthRadius ?? 1,
      moonRadius: config.moonRadius ?? 0.27,
      moonDistance: config.moonDistance ?? 3.5,
      timeScale: config.timeScale ?? 1.67
    };
    
    this.moonGroup = new THREE.Group();
    this.moonGroup.name = 'moonSystem';
    this.scene.add(this.moonGroup);
  }
  
  // ═══════════════════════════════════════════════════════════════════════════
  // 🌙 MOON CREATION
  // ═══════════════════════════════════════════════════════════════════════════
  
  public async initialize(): Promise<void> {
    await this.createMoon();
    this.createLunarTerrain();
    this.createStarshipLander();
    this.createDustSystem();
    
    // Initially hidden
    this.moonGroup.visible = false;
  }
  
  private createMoon(): Promise<void> {
    return new Promise((resolve) => {
      // Position moon relative to Earth
      this.moonGroup.position.set(this.config.moonDistance, 0.3, 0.5);
      
      const textureLoader = new THREE.TextureLoader();
      
      // Using Three.js hosted moon texture (reliable source)
      const moonTextureUrl = 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/moon_1024.jpg';
      
      textureLoader.load(moonTextureUrl, (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        
        // High-detail moon sphere
        const moonGeom = new THREE.SphereGeometry(this.config.moonRadius, 128, 128);
        const moonMat = new THREE.MeshPhongMaterial({
          map: texture,
          bumpMap: texture,
          bumpScale: 0.003,
          shininess: 2,
          specular: new THREE.Color(0x111111)
        });
        
        this.moonSurface = new THREE.Mesh(moonGeom, moonMat);
        this.moonSurface.name = 'moonSurface';
        this.moonGroup.add(this.moonSurface);
        
        resolve();
      }, undefined, () => {
        // Fallback - create moon without texture
        const moonGeom = new THREE.SphereGeometry(this.config.moonRadius, 64, 64);
        const moonMat = new THREE.MeshPhongMaterial({
          color: 0x888888,
          shininess: 2
        });
        this.moonSurface = new THREE.Mesh(moonGeom, moonMat);
        this.moonGroup.add(this.moonSurface);
        resolve();
      });
    });
  }
  
  private createLunarTerrain(): void {
    this.lunarTerrain = new THREE.Group();
    this.lunarTerrain.name = 'lunarTerrain';
    
    // Landing pad marker (green ring)
    const padGeom = new THREE.RingGeometry(0.015, 0.02, 32);
    const padMat = new THREE.MeshBasicMaterial({ 
      color: 0x00ff00, 
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
    });
    const landingPad = new THREE.Mesh(padGeom, padMat);
    landingPad.rotation.x = -Math.PI / 2;
    landingPad.position.y = this.config.moonRadius + 0.001;
    this.lunarTerrain.add(landingPad);
    
    // Inner crosshair
    const crossGeom = new THREE.RingGeometry(0.003, 0.005, 4);
    const crossMat = new THREE.MeshBasicMaterial({ 
      color: 0x00ff00, 
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8
    });
    const cross = new THREE.Mesh(crossGeom, crossMat);
    cross.rotation.x = -Math.PI / 2;
    cross.rotation.z = Math.PI / 4;
    cross.position.y = this.config.moonRadius + 0.001;
    this.lunarTerrain.add(cross);
    
    // Crater rings for visual interest
    for (let i = 0; i < 12; i++) {
      const craterSize = 0.008 + Math.random() * 0.025;
      const craterGeom = new THREE.RingGeometry(craterSize * 0.7, craterSize, 16);
      const craterMat = new THREE.MeshBasicMaterial({
        color: 0x555555,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.25
      });
      const crater = new THREE.Mesh(craterGeom, craterMat);
      crater.rotation.x = -Math.PI / 2;
      
      // Random position around landing zone
      const angle = Math.random() * Math.PI * 2;
      const dist = 0.05 + Math.random() * 0.15;
      crater.position.set(
        Math.cos(angle) * dist,
        this.config.moonRadius + 0.0005,
        Math.sin(angle) * dist
      );
      this.lunarTerrain.add(crater);
    }
    
    this.moonGroup.add(this.lunarTerrain);
  }
  
  private createStarshipLander(): void {
    this.starshipLander = new THREE.Group();
    this.starshipLander.name = 'starshipLander';
    
    // Main body - tall stainless steel cylinder
    const bodyGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.1, 24);
    const bodyMat = new THREE.MeshPhongMaterial({
      color: 0xd4d4d4,
      shininess: 100,
      specular: new THREE.Color(0x666666)
    });
    const body = new THREE.Mesh(bodyGeom, bodyMat);
    body.position.y = 0.05;
    this.starshipLander.add(body);
    
    // Nose cone
    const noseGeom = new THREE.ConeGeometry(0.015, 0.035, 24);
    const noseMat = new THREE.MeshPhongMaterial({
      color: 0xe0e0e0,
      shininess: 120
    });
    const nose = new THREE.Mesh(noseGeom, noseMat);
    nose.position.y = 0.1175;
    this.starshipLander.add(nose);
    
    // Black heat shield tiles (on belly side)
    const tilesGeom = new THREE.CylinderGeometry(0.0151, 0.0151, 0.08, 24, 1, false, 0, Math.PI);
    const tilesMat = new THREE.MeshPhongMaterial({
      color: 0x1a1a1a,
      shininess: 10
    });
    const tiles = new THREE.Mesh(tilesGeom, tilesMat);
    tiles.position.y = 0.05;
    tiles.rotation.y = Math.PI;
    this.starshipLander.add(tiles);
    
    // Forward flaps (2)
    const flapGeom = new THREE.BoxGeometry(0.035, 0.004, 0.02);
    const flapMat = new THREE.MeshPhongMaterial({ color: 0x2a2a2a });
    
    const flapFwd1 = new THREE.Mesh(flapGeom, flapMat);
    flapFwd1.position.set(0, 0.075, 0.018);
    flapFwd1.name = 'flapFwd1';
    this.starshipLander.add(flapFwd1);
    
    const flapFwd2 = new THREE.Mesh(flapGeom, flapMat);
    flapFwd2.position.set(0, 0.075, -0.018);
    flapFwd2.name = 'flapFwd2';
    this.starshipLander.add(flapFwd2);
    
    // Aft flaps (2)
    const flapAft1 = new THREE.Mesh(flapGeom, flapMat);
    flapAft1.position.set(0, 0.02, 0.018);
    flapAft1.name = 'flapAft1';
    this.starshipLander.add(flapAft1);
    
    const flapAft2 = new THREE.Mesh(flapGeom, flapMat);
    flapAft2.position.set(0, 0.02, -0.018);
    flapAft2.name = 'flapAft2';
    this.starshipLander.add(flapAft2);
    
    // Landing legs (6)
    const legMat = new THREE.MeshPhongMaterial({ color: 0x333333 });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const legGeom = new THREE.CylinderGeometry(0.002, 0.003, 0.025, 8);
      const leg = new THREE.Mesh(legGeom, legMat);
      leg.position.set(
        Math.cos(angle) * 0.018,
        -0.008,
        Math.sin(angle) * 0.018
      );
      leg.rotation.x = Math.PI / 5;
      leg.rotation.z = -angle + Math.PI / 2;
      leg.name = `leg${i}`;
      this.starshipLander.add(leg);
    }
    
    // Raptor engines (3 visible from bottom)
    const engineMat = new THREE.MeshPhongMaterial({ color: 0x444444, shininess: 50 });
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const engineGeom = new THREE.CylinderGeometry(0.004, 0.005, 0.008, 12);
      const engine = new THREE.Mesh(engineGeom, engineMat);
      engine.position.set(
        Math.cos(angle) * 0.008,
        -0.004,
        Math.sin(angle) * 0.008
      );
      engine.name = `engine${i}`;
      this.starshipLander.add(engine);
    }
    
    // Engine glow light
    const engineGlow = new THREE.PointLight(0xff6600, 0, 0.3);
    engineGlow.position.y = -0.01;
    engineGlow.name = 'engineGlow';
    this.starshipLander.add(engineGlow);
    
    // Engine exhaust cone (visible when engines on)
    const exhaustGeom = new THREE.ConeGeometry(0.02, 0.06, 16, 1, true);
    const exhaustMat = new THREE.MeshBasicMaterial({
      color: 0xff4400,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide
    });
    const exhaust = new THREE.Mesh(exhaustGeom, exhaustMat);
    exhaust.position.y = -0.04;
    exhaust.rotation.x = Math.PI;
    exhaust.name = 'exhaust';
    exhaust.visible = false;
    this.starshipLander.add(exhaust);
    
    this.starshipLander.visible = false;
    this.moonGroup.add(this.starshipLander);
  }
  
  private createDustSystem(): void {
    const particleCount = 3000;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const lifetimes = new Float32Array(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;
      
      // Radial outward velocity
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.02 + Math.random() * 0.08;
      velocities[i * 3] = Math.cos(angle) * speed;
      velocities[i * 3 + 1] = Math.random() * 0.01;
      velocities[i * 3 + 2] = Math.sin(angle) * speed;
      
      lifetimes[i] = 0;
    }
    
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const material = new THREE.PointsMaterial({
      color: 0x999999,
      size: 0.003,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    
    const points = new THREE.Points(geometry, material);
    points.visible = false;
    points.position.y = this.config.moonRadius;
    
    this.dustSystem = {
      points,
      velocities,
      lifetimes,
      active: false
    };
    
    this.moonGroup.add(points);
  }
  
  // ═══════════════════════════════════════════════════════════════════════════
  // 🎬 ANIMATION & UPDATES
  // ═══════════════════════════════════════════════════════════════════════════
  
  public show(): void {
    this.moonGroup.visible = true;
    // Keep the moon system's lander HIDDEN - the actual rocket does the landing!
    if (this.starshipLander) this.starshipLander.visible = false;
    if (this.dustSystem) this.dustSystem.points.visible = false;
    this.resetState();
  }
  
  public hide(): void {
    this.moonGroup.visible = false;
    if (this.starshipLander) this.starshipLander.visible = false;
    if (this.dustSystem) this.dustSystem.points.visible = false;
  }
  
  public resetState(): void {
    this.state = {
      phase: 'COUNTDOWN',
      missionTime: -30,
      altitude: 0,
      velocity: 0,
      landerFlipped: false,
      enginesOn: false,
      dustActive: false
    };
    
    if (this.starshipLander) {
      this.starshipLander.visible = false;
      this.starshipLander.rotation.set(0, 0, 0);
      this.starshipLander.position.set(0, this.config.moonRadius + 0.5, 0);
    }
  }
  
  public getPhaseForTime(flightTime: number): MoonPhase {
    for (const [phase, timing] of Object.entries(MOON_PHASE_TIMELINE)) {
      if (flightTime >= timing.start && flightTime < timing.end) {
        return phase as MoonPhase;
      }
    }
    return 'LANDED';
  }
  
  public update(deltaTime: number, flightTime: number): MoonLandingState {
    const phase = this.getPhaseForTime(flightTime);
    this.state.phase = phase;
    this.state.missionTime = flightTime;
    
    // Update lander based on phase
    this.updateLander(phase, flightTime);
    
    // Update dust particles
    this.updateDust(deltaTime, phase);
    
    return this.state;
  }
  
  private updateLander(phase: MoonPhase, flightTime: number): void {
    if (!this.starshipLander) return;
    
    const exhaust = this.starshipLander.getObjectByName('exhaust') as THREE.Mesh;
    const engineGlow = this.starshipLander.getObjectByName('engineGlow') as THREE.PointLight;
    
    switch (phase) {
      case 'TLI':
        // Show lander departing Earth toward Moon
        this.starshipLander.visible = true;
        this.state.enginesOn = true;
        if (exhaust) exhaust.visible = true;
        if (engineGlow) engineGlow.intensity = 2;
        
        // Position between Earth and Moon
        const tliProgress = (flightTime - 30) / 15;
        this.starshipLander.position.lerpVectors(
          new THREE.Vector3(-this.config.moonDistance + 0.5, 0.5, 0),
          new THREE.Vector3(-0.3, 0.4, 0.1),
          tliProgress
        );
        // Point toward Moon
        this.starshipLander.lookAt(this.moonGroup.position);
        this.starshipLander.rotateX(Math.PI / 2);
        break;
        
      case 'MOON_COAST':
        // Coasting - engines off
        this.state.enginesOn = false;
        if (exhaust) exhaust.visible = false;
        if (engineGlow) engineGlow.intensity = 0;
        
        const coastProgress = (flightTime - 45) / 25;
        this.starshipLander.position.lerpVectors(
          new THREE.Vector3(-0.3, 0.4, 0.1),
          new THREE.Vector3(0.1, this.config.moonRadius + 0.3, 0.1),
          coastProgress
        );
        break;
        
      case 'LOI':
        // Braking into lunar orbit
        this.state.enginesOn = true;
        if (exhaust) exhaust.visible = true;
        if (engineGlow) engineGlow.intensity = 1.5;
        
        const loiProgress = (flightTime - 70) / 10;
        // Circular motion around Moon
        const loiAngle = loiProgress * Math.PI * 0.5;
        this.starshipLander.position.set(
          Math.sin(loiAngle) * 0.15,
          this.config.moonRadius + 0.25 - loiProgress * 0.05,
          Math.cos(loiAngle) * 0.15
        );
        break;
        
      case 'DEORBIT':
        this.state.enginesOn = true;
        if (exhaust) exhaust.visible = true;
        if (engineGlow) engineGlow.intensity = 1;
        
        const deorbitProgress = (flightTime - 80) / 10;
        this.starshipLander.position.set(
          0.1 - deorbitProgress * 0.1,
          this.config.moonRadius + 0.2 - deorbitProgress * 0.05,
          0.05
        );
        break;
        
      case 'POWERED_DESCENT':
        this.state.enginesOn = true;
        if (exhaust) exhaust.visible = true;
        if (engineGlow) engineGlow.intensity = 2;
        
        const pdProgress = (flightTime - 90) / 20;
        this.state.altitude = 0.15 - pdProgress * 0.1;
        this.starshipLander.position.set(
          0.02 - pdProgress * 0.02,
          this.config.moonRadius + this.state.altitude,
          0.02 - pdProgress * 0.02
        );
        
        // Belly-first orientation (horizontal)
        this.starshipLander.rotation.set(Math.PI / 2, 0, 0);
        break;
        
      case 'BELLY_FLOP':
        // THE FLIP! Most dramatic moment
        this.state.enginesOn = true;
        if (exhaust) exhaust.visible = true;
        if (engineGlow) engineGlow.intensity = 3;
        
        const flipProgress = (flightTime - 110) / 10;
        this.state.altitude = 0.05 - flipProgress * 0.02;
        this.starshipLander.position.y = this.config.moonRadius + this.state.altitude;
        
        // Rotate from horizontal to vertical
        const flipAngle = (1 - flipProgress) * Math.PI / 2;
        this.starshipLander.rotation.set(flipAngle, 0, 0);
        this.state.landerFlipped = flipProgress > 0.5;
        break;
        
      case 'TERMINAL':
        this.state.enginesOn = true;
        this.state.landerFlipped = true;
        if (exhaust) exhaust.visible = true;
        if (engineGlow) engineGlow.intensity = 2;
        
        const termProgress = (flightTime - 120) / 15;
        this.state.altitude = 0.03 - termProgress * 0.025;
        this.starshipLander.position.set(0, this.config.moonRadius + this.state.altitude, 0);
        this.starshipLander.rotation.set(0, 0, 0);
        
        // Start dust
        this.state.dustActive = termProgress > 0.3;
        break;
        
      case 'HOVER':
        this.state.enginesOn = true;
        this.state.dustActive = true;
        if (exhaust) exhaust.visible = true;
        if (engineGlow) engineGlow.intensity = 1.5;
        
        const hoverProgress = (flightTime - 135) / 10;
        this.state.altitude = 0.005 + Math.sin(hoverProgress * 4) * 0.001;
        this.starshipLander.position.set(
          Math.sin(hoverProgress * 2) * 0.002,
          this.config.moonRadius + this.state.altitude,
          Math.cos(hoverProgress * 2) * 0.002
        );
        break;
        
      case 'TOUCHDOWN':
        this.state.enginesOn = true;
        this.state.dustActive = true;
        if (engineGlow) engineGlow.intensity = 1;
        
        const tdProgress = (flightTime - 145) / 3;
        this.state.altitude = 0.005 * (1 - tdProgress);
        this.starshipLander.position.set(0, this.config.moonRadius + this.state.altitude, 0);
        break;
        
      case 'LANDED':
        // Engines off, dust settles
        this.state.enginesOn = false;
        this.state.dustActive = false;
        this.state.altitude = 0;
        if (exhaust) exhaust.visible = false;
        if (engineGlow) engineGlow.intensity = 0;
        this.starshipLander.position.set(0, this.config.moonRadius + 0.001, 0);
        break;
    }
  }
  
  private updateDust(deltaTime: number, phase: MoonPhase): void {
    if (!this.dustSystem) return;
    
    const shouldShowDust = ['TERMINAL', 'HOVER', 'TOUCHDOWN'].includes(phase);
    this.dustSystem.points.visible = shouldShowDust;
    
    if (!shouldShowDust) return;
    
    const positions = this.dustSystem.points.geometry.attributes['position'].array as Float32Array;
    const velocities = this.dustSystem.velocities;
    const lifetimes = this.dustSystem.lifetimes;
    
    for (let i = 0; i < lifetimes.length; i++) {
      lifetimes[i] -= deltaTime;
      
      if (lifetimes[i] <= 0) {
        // Respawn particle at lander position
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * 0.01;
        positions[i * 3] = Math.cos(angle) * dist;
        positions[i * 3 + 1] = 0;
        positions[i * 3 + 2] = Math.sin(angle) * dist;
        
        // New velocity
        const speed = 0.02 + Math.random() * 0.06;
        velocities[i * 3] = Math.cos(angle) * speed;
        velocities[i * 3 + 1] = Math.random() * 0.005;
        velocities[i * 3 + 2] = Math.sin(angle) * speed;
        
        lifetimes[i] = 1 + Math.random() * 2;
      } else {
        // Update position
        positions[i * 3] += velocities[i * 3] * deltaTime;
        positions[i * 3 + 1] += velocities[i * 3 + 1] * deltaTime;
        positions[i * 3 + 2] += velocities[i * 3 + 2] * deltaTime;
        
        // Gravity (very weak on Moon)
        velocities[i * 3 + 1] -= 0.001 * deltaTime;
      }
    }
    
    (this.dustSystem.points.geometry.attributes['position'] as THREE.BufferAttribute).needsUpdate = true;
  }
  
  // ═══════════════════════════════════════════════════════════════════════════
  // 📹 CAMERA HELPERS
  // ═══════════════════════════════════════════════════════════════════════════
  
  public getLanderPosition(): THREE.Vector3 {
    if (this.starshipLander) {
      return this.starshipLander.position.clone().add(this.moonGroup.position);
    }
    return this.moonGroup.position.clone();
  }
  
  public getMoonPosition(): THREE.Vector3 {
    return this.moonGroup.position.clone();
  }
  
  public getCameraTargetForPhase(phase: MoonPhase): { position: THREE.Vector3; target: THREE.Vector3 } {
    const moonPos = this.moonGroup.position;
    const landerPos = this.getLanderPosition();
    
    switch (phase) {
      case 'TLI':
      case 'MOON_COAST':
        // Wide shot showing Earth, lander, and Moon
        return {
          position: new THREE.Vector3(0, 1.5, 3),
          target: landerPos
        };
        
      case 'LOI':
      case 'DEORBIT':
        // Orbital view
        return {
          position: moonPos.clone().add(new THREE.Vector3(0.5, 0.3, 0.5)),
          target: landerPos
        };
        
      case 'POWERED_DESCENT':
      case 'BELLY_FLOP':
        // Side view for flip
        return {
          position: moonPos.clone().add(new THREE.Vector3(0.15, 0.1, 0.15)),
          target: landerPos
        };
        
      case 'TERMINAL':
      case 'HOVER':
      case 'TOUCHDOWN':
        // Close surface view
        return {
          position: moonPos.clone().add(new THREE.Vector3(0.08, 0.05, 0.08)),
          target: landerPos
        };
        
      case 'LANDED':
        // Victory shot
        return {
          position: moonPos.clone().add(new THREE.Vector3(0.1, 0.03, 0.1)),
          target: landerPos
        };
        
      default:
        return {
          position: new THREE.Vector3(0, 2, 4),
          target: moonPos
        };
    }
  }
  
  // ═══════════════════════════════════════════════════════════════════════════
  // 🧹 CLEANUP
  // ═══════════════════════════════════════════════════════════════════════════
  
  public dispose(): void {
    this.moonGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach(m => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    });
    this.scene.remove(this.moonGroup);
  }
}
