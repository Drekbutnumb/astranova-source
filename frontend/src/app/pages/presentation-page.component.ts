import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-presentation-page',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="presentation-page">
      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <!-- ANIMATED COSMIC BACKGROUND                                                  -->
      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <div class="cosmic-bg">
        <div class="stars-layer"></div>
        <div class="nebula-layer"></div>
        <div class="grid-layer"></div>
        <div class="particles-layer">
          @for (i of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20]; track i) {
            <div class="particle" [style.--i]="i"></div>
          }
        </div>
        <div class="orbital-layer">
          <div class="orbit orbit-1"><div class="orbit-dot"></div></div>
          <div class="orbit orbit-2"><div class="orbit-dot"></div></div>
          <div class="orbit orbit-3"><div class="orbit-dot"></div></div>
        </div>
        <div class="glow-layer">
          <div class="glow glow-cyan"></div>
          <div class="glow glow-purple"></div>
          <div class="glow glow-pink"></div>
        </div>
      </div>

      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <!-- HERO SECTION                                                                -->
      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <section class="hero-section">
        <div class="hero-content">
          <!-- Badge -->
          <div class="hero-badge">
            <span class="badge-glow"></span>
            <span class="badge-icon">🚀</span>
            <span class="badge-text">AEROSPACE MISSION CONTROL PLATFORM</span>
            <span class="badge-version">v2.0</span>
          </div>

          <!-- Title -->
          <h1 class="hero-title">
            <span class="title-astra">ASTRA</span>
            <span class="title-nova">NOVA</span>
          </h1>

          <!-- Subtitle -->
          <p class="hero-subtitle">
            Next-generation <span class="hl-cyan">satellite launch scheduling</span> system powered by 
            <span class="hl-purple">artificial intelligence</span>, featuring real-time mission control, 
            <span class="hl-pink">3D orbital visualization</span>, and predictive analytics engine
          </p>

          <!-- Hero Stats -->
          <div class="hero-metrics">
            <div class="metric-card">
              <div class="metric-icon cyan"><i-lucide name="rocket" class="w-6 h-6"></i-lucide></div>
              <div class="metric-value">∞</div>
              <div class="metric-label">Missions Supported</div>
            </div>
            <div class="metric-card">
              <div class="metric-icon purple"><i-lucide name="cpu" class="w-6 h-6"></i-lucide></div>
              <div class="metric-value">AI</div>
              <div class="metric-label">Powered Scheduling</div>
            </div>
            <div class="metric-card">
              <div class="metric-icon pink"><i-lucide name="globe" class="w-6 h-6"></i-lucide></div>
              <div class="metric-value">3D</div>
              <div class="metric-label">Globe Visualization</div>
            </div>
            <div class="metric-card">
              <div class="metric-icon green"><i-lucide name="zap" class="w-6 h-6"></i-lucide></div>
              <div class="metric-value">RT</div>
              <div class="metric-label">Real-Time Telemetry</div>
            </div>
          </div>

          <!-- Scroll Indicator -->
          <div class="scroll-hint">
            <div class="scroll-mouse"><div class="scroll-wheel"></div></div>
            <span>SCROLL TO EXPLORE</span>
          </div>
        </div>

        <!-- Floating Elements -->
        <div class="hero-floaters">
          <div class="floater sat-1">🛰️</div>
          <div class="floater sat-2">🚀</div>
          <div class="floater sat-3">🌍</div>
        </div>
      </section>

      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <!-- FEATURES SECTION                                                            -->
      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <section class="features-section">
        <div class="section-container">
          <!-- Section Header -->
          <div class="section-header">
            <div class="section-badge">
              <i-lucide name="sparkles" class="w-4 h-4"></i-lucide>
              <span>CAPABILITIES</span>
            </div>
            <h2 class="section-title">Powerful Features</h2>
            <p class="section-subtitle">Everything you need to manage complex aerospace operations</p>
          </div>

          <!-- Features Grid -->
          <div class="features-grid">
            <!-- Feature 1: AI Scheduling -->
            <div class="feature-card" style="--accent: #8b5cf6">
              <div class="feature-glow" style="background: linear-gradient(90deg, transparent, #8b5cf6, transparent)"></div>
              <div class="feature-shine"></div>
              <div class="feature-icon" style="color: #8b5cf6; border-color: #8b5cf640; box-shadow: 0 0 30px #8b5cf620">
                <span class="icon-emoji">🤖</span>
              </div>
              <h3 class="feature-title">AI-Powered Scheduling</h3>
              <p class="feature-desc">Multi-factor optimization algorithm analyzes pad availability, rocket readiness, payload capacity, and buffer requirements to suggest optimal launch windows.</p>
              <div class="feature-tags">
                <span class="feature-tag" style="border-color: #8b5cf640; color: #8b5cf6">Machine Learning</span>
                <span class="feature-tag" style="border-color: #8b5cf640; color: #8b5cf6">Optimization</span>
                <span class="feature-tag" style="border-color: #8b5cf640; color: #8b5cf6">Auto-Book</span>
              </div>
              <div class="feature-number" style="color: #8b5cf630">01</div>
            </div>
            <!-- Feature 2: 3D Globe -->
            <div class="feature-card" style="--accent: #06b6d4">
              <div class="feature-glow" style="background: linear-gradient(90deg, transparent, #06b6d4, transparent)"></div>
              <div class="feature-shine"></div>
              <div class="feature-icon" style="color: #06b6d4; border-color: #06b6d440; box-shadow: 0 0 30px #06b6d420">
                <span class="icon-emoji">🌍</span>
              </div>
              <h3 class="feature-title">3D Globe Visualization</h3>
              <p class="feature-desc">Interactive WebGL-powered globe displaying launch sites, orbital paths, satellite positions, and real-time mission tracking with cinematic animations.</p>
              <div class="feature-tags">
                <span class="feature-tag" style="border-color: #06b6d440; color: #06b6d4">Three.js</span>
                <span class="feature-tag" style="border-color: #06b6d440; color: #06b6d4">WebGL</span>
                <span class="feature-tag" style="border-color: #06b6d440; color: #06b6d4">Real-Time</span>
              </div>
              <div class="feature-number" style="color: #06b6d430">02</div>
            </div>
            <!-- Feature 3: Mission Control -->
            <div class="feature-card" style="--accent: #ec4899">
              <div class="feature-glow" style="background: linear-gradient(90deg, transparent, #ec4899, transparent)"></div>
              <div class="feature-shine"></div>
              <div class="feature-icon" style="color: #ec4899; border-color: #ec489940; box-shadow: 0 0 30px #ec489920">
                <span class="icon-emoji">🚀</span>
              </div>
              <h3 class="feature-title">Mission Control Center</h3>
              <p class="feature-desc">Comprehensive command dashboard with live telemetry, countdown timers, phase tracking, and system health monitoring for complete situational awareness.</p>
              <div class="feature-tags">
                <span class="feature-tag" style="border-color: #ec489940; color: #ec4899">Real-Time</span>
                <span class="feature-tag" style="border-color: #ec489940; color: #ec4899">Telemetry</span>
                <span class="feature-tag" style="border-color: #ec489940; color: #ec4899">Monitoring</span>
              </div>
              <div class="feature-number" style="color: #ec489930">03</div>
            </div>
            <!-- Feature 4: Launch Window -->
            <div class="feature-card" style="--accent: #f59e0b">
              <div class="feature-glow" style="background: linear-gradient(90deg, transparent, #f59e0b, transparent)"></div>
              <div class="feature-shine"></div>
              <div class="feature-icon" style="color: #f59e0b; border-color: #f59e0b40; box-shadow: 0 0 30px #f59e0b20">
                <span class="icon-emoji">📅</span>
              </div>
              <h3 class="feature-title">Launch Window Management</h3>
              <p class="feature-desc">Gantt-style timeline visualization for mission scheduling with conflict detection, resource allocation, and drag-and-drop window adjustments.</p>
              <div class="feature-tags">
                <span class="feature-tag" style="border-color: #f59e0b40; color: #f59e0b">D3.js</span>
                <span class="feature-tag" style="border-color: #f59e0b40; color: #f59e0b">Gantt Charts</span>
                <span class="feature-tag" style="border-color: #f59e0b40; color: #f59e0b">Conflicts</span>
              </div>
              <div class="feature-number" style="color: #f59e0b30">04</div>
            </div>
            <!-- Feature 5: Validation -->
            <div class="feature-card" style="--accent: #10b981">
              <div class="feature-glow" style="background: linear-gradient(90deg, transparent, #10b981, transparent)"></div>
              <div class="feature-shine"></div>
              <div class="feature-icon" style="color: #10b981; border-color: #10b98140; box-shadow: 0 0 30px #10b98120">
                <span class="icon-emoji">🛡️</span>
              </div>
              <h3 class="feature-title">Validation & Safety</h3>
              <p class="feature-desc">Comprehensive constraint checking including payload capacity, pad compatibility, rocket availability, and schedule overlap prevention.</p>
              <div class="feature-tags">
                <span class="feature-tag" style="border-color: #10b98140; color: #10b981">Validation</span>
                <span class="feature-tag" style="border-color: #10b98140; color: #10b981">Constraints</span>
                <span class="feature-tag" style="border-color: #10b98140; color: #10b981">Safety</span>
              </div>
              <div class="feature-number" style="color: #10b98130">05</div>
            </div>
            <!-- Feature 6: Analytics -->
            <div class="feature-card" style="--accent: #06b6d4">
              <div class="feature-glow" style="background: linear-gradient(90deg, transparent, #06b6d4, transparent)"></div>
              <div class="feature-shine"></div>
              <div class="feature-icon" style="color: #06b6d4; border-color: #06b6d440; box-shadow: 0 0 30px #06b6d420">
                <span class="icon-emoji">📊</span>
              </div>
              <h3 class="feature-title">Analytics & KPIs</h3>
              <p class="feature-desc">Mission success rates, resource utilization metrics, launch cadence analysis, and predictive insights for operational excellence.</p>
              <div class="feature-tags">
                <span class="feature-tag" style="border-color: #06b6d440; color: #06b6d4">Analytics</span>
                <span class="feature-tag" style="border-color: #06b6d440; color: #06b6d4">Reports</span>
                <span class="feature-tag" style="border-color: #06b6d440; color: #06b6d4">Insights</span>
              </div>
              <div class="feature-number" style="color: #06b6d430">06</div>
            </div>
          </div>
        </div>
      </section>

      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <!-- TECHNOLOGY STACK SECTION                                                    -->
      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <section class="tech-section">
        <div class="section-container">
          <!-- Section Header -->
          <div class="section-header">
            <div class="section-badge purple">
              <i-lucide name="layers" class="w-4 h-4"></i-lucide>
              <span>TECH STACK</span>
            </div>
            <h2 class="section-title">Built With Excellence</h2>
            <p class="section-subtitle">Modern technologies for enterprise-grade performance</p>
          </div>

          <!-- Tech Categories -->
          <div class="tech-categories">
            <!-- Frontend -->
            <div class="tech-category">
              <div class="category-header cyan">
                <div class="category-icon"><i-lucide name="monitor" class="w-5 h-5"></i-lucide></div>
                <h3>Frontend</h3>
              </div>
              <div class="tech-items">
                <div class="tech-item">
                  <div class="tech-logo">⚡</div>
                  <div class="tech-info">
                    <span class="tech-name">Angular 21</span>
                    <span class="tech-detail">Signals, Standalone Components, Zoneless</span>
                  </div>
                </div>
                <div class="tech-item">
                  <div class="tech-logo">🌐</div>
                  <div class="tech-info">
                    <span class="tech-name">Three.js</span>
                    <span class="tech-detail">WebGL, 3D Globe, Orbital Mechanics</span>
                  </div>
                </div>
                <div class="tech-item">
                  <div class="tech-logo">🎨</div>
                  <div class="tech-info">
                    <span class="tech-name">Tailwind CSS</span>
                    <span class="tech-detail">Utility-First, Glass Morphism, Animations</span>
                  </div>
                </div>
                <div class="tech-item">
                  <div class="tech-logo">📊</div>
                  <div class="tech-info">
                    <span class="tech-name">D3.js</span>
                    <span class="tech-detail">Data Visualization, Gantt Charts, Analytics</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Backend -->
            <div class="tech-category">
              <div class="category-header purple">
                <div class="category-icon"><i-lucide name="server" class="w-5 h-5"></i-lucide></div>
                <h3>Backend</h3>
              </div>
              <div class="tech-items">
                <div class="tech-item">
                  <div class="tech-logo">🍃</div>
                  <div class="tech-info">
                    <span class="tech-name">Spring Boot 3.2</span>
                    <span class="tech-detail">REST API, Validation, OpenAPI</span>
                  </div>
                </div>
                <div class="tech-item">
                  <div class="tech-logo">🗄️</div>
                  <div class="tech-info">
                    <span class="tech-name">JPA / Hibernate</span>
                    <span class="tech-detail">ORM, Relationships, Auditing</span>
                  </div>
                </div>
                <div class="tech-item">
                  <div class="tech-logo">🐬</div>
                  <div class="tech-info">
                    <span class="tech-name">MySQL 8.0</span>
                    <span class="tech-detail">RDBMS, Transactions, Indexing</span>
                  </div>
                </div>
                <div class="tech-item">
                  <div class="tech-logo">📝</div>
                  <div class="tech-info">
                    <span class="tech-name">Lombok</span>
                    <span class="tech-detail">Builders, Data Classes, Logging</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- AI & Analytics -->
            <div class="tech-category">
              <div class="category-header pink">
                <div class="category-icon"><i-lucide name="brain" class="w-5 h-5"></i-lucide></div>
                <h3>AI & Analytics</h3>
              </div>
              <div class="tech-items">
                <div class="tech-item">
                  <div class="tech-logo">🤖</div>
                  <div class="tech-info">
                    <span class="tech-name">AI Scheduling Engine</span>
                    <span class="tech-detail">Multi-Factor Scoring, Optimization</span>
                  </div>
                </div>
                <div class="tech-item">
                  <div class="tech-logo">📈</div>
                  <div class="tech-info">
                    <span class="tech-name">Predictive Analytics</span>
                    <span class="tech-detail">Conflict Detection, Load Balancing</span>
                  </div>
                </div>
                <div class="tech-item">
                  <div class="tech-logo">⚙️</div>
                  <div class="tech-info">
                    <span class="tech-name">Auto-Booking</span>
                    <span class="tech-detail">Threshold-Based, Smart Allocation</span>
                  </div>
                </div>
                <div class="tech-item">
                  <div class="tech-logo">🎯</div>
                  <div class="tech-info">
                    <span class="tech-name">Resource Optimization</span>
                    <span class="tech-detail">Pad/Rocket Utilization, Buffer Calc</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <!-- ARCHITECTURE DIAGRAM SECTION                                                -->
      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <section class="architecture-section">
        <div class="section-container">
          <!-- Section Header -->
          <div class="section-header">
            <div class="section-badge green">
              <i-lucide name="git-branch" class="w-4 h-4"></i-lucide>
              <span>SYSTEM DESIGN</span>
            </div>
            <h2 class="section-title">Architecture Overview</h2>
            <p class="section-subtitle">Full-stack aerospace command & control infrastructure</p>
          </div>

          <!-- Legend -->
          <div class="arch-legend">
            <div class="legend-item"><span class="dot cyan"></span>Frontend</div>
            <div class="legend-item"><span class="dot purple"></span>API Layer</div>
            <div class="legend-item"><span class="dot pink"></span>AI Engine</div>
            <div class="legend-item"><span class="dot orange"></span>Services</div>
            <div class="legend-item"><span class="dot green"></span>Data Layer</div>
          </div>

          <!-- THE MAJESTIC DIAGRAM -->
          <div class="arch-diagram">
            <!-- Diagram Background Effects -->
            <div class="diagram-bg-effects">
              <div class="diagram-grid"></div>
              <div class="diagram-glow glow-1"></div>
              <div class="diagram-glow glow-2"></div>
              <div class="diagram-particles">
                @for (i of [1,2,3,4,5,6,7,8]; track i) {
                  <div class="d-particle" [style.--pi]="i"></div>
                }
              </div>
            </div>
            
            <!-- ═══ LAYER 1: CLIENT ═══ -->
            <div class="arch-layer layer-1">
              <div class="layer-label">
                <span class="label-icon">👤</span>
                <span class="label-text">CLIENT LAYER</span>
                <span class="label-line"></span>
              </div>
              <div class="layer-nodes">
                <div class="arch-node cyan" (click)="selectNode('angular')" [class.active]="selectedNode() === 'angular'">
                  <div class="node-bg"></div>
                  <div class="node-border"></div>
                  <div class="node-pulse"></div>
                  <div class="node-content">
                    <div class="node-icon">⚡</div>
                    <div class="node-name">Angular 21</div>
                    <div class="node-sub">Signals • Standalone</div>
                  </div>
                  <div class="node-hover-info">Frontend Framework</div>
                </div>
                <div class="arch-connector h">
                  <div class="connector-line"></div>
                  <div class="flow"><span></span><span></span><span></span></div>
                </div>
                <div class="arch-node cyan" (click)="selectNode('globe')" [class.active]="selectedNode() === 'globe'">
                  <div class="node-bg"></div>
                  <div class="node-border"></div>
                  <div class="node-pulse"></div>
                  <div class="node-content">
                    <div class="node-icon">🌍</div>
                    <div class="node-name">3D Globe</div>
                    <div class="node-sub">Three.js • WebGL</div>
                  </div>
                  <div class="node-hover-info">3D Visualization</div>
                </div>
                <div class="arch-connector h">
                  <div class="connector-line"></div>
                  <div class="flow"><span></span><span></span><span></span></div>
                </div>
                <div class="arch-node cyan" (click)="selectNode('ui')" [class.active]="selectedNode() === 'ui'">
                  <div class="node-bg"></div>
                  <div class="node-border"></div>
                  <div class="node-pulse"></div>
                  <div class="node-content">
                    <div class="node-icon">🎨</div>
                    <div class="node-name">UI System</div>
                    <div class="node-sub">Tailwind • D3</div>
                  </div>
                  <div class="node-hover-info">Design System</div>
                </div>
              </div>
            </div>

            <!-- VERTICAL CONNECTORS 1 -->
            <div class="arch-vconnectors">
              @for (i of [1,2,3]; track i) {
                <div class="arch-connector v" [style.--vi]="i">
                  <div class="connector-line"></div>
                  <div class="flow v"><span></span><span></span></div>
                </div>
              }
            </div>

            <!-- ═══ LAYER 2: API GATEWAY ═══ -->
            <div class="arch-layer layer-2">
              <div class="layer-label">
                <span class="label-icon">🔌</span>
                <span class="label-text">API GATEWAY</span>
                <span class="label-line"></span>
              </div>
              <div class="layer-nodes">
                <div class="arch-node purple wide api-node">
                  <div class="node-bg"></div>
                  <div class="node-border animated-border"></div>
                  <div class="node-pulse"></div>
                  <div class="node-scanner"></div>
                  <div class="node-content">
                    <div class="node-header">
                      <span class="node-icon">🚀</span>
                      <span class="node-name">Spring Boot REST API</span>
                      <span class="api-status">● LIVE</span>
                    </div>
                    <div class="endpoints-grid">
                      <span class="endpoint highlight"><span class="ep-method">GET</span> /api/missions</span>
                      <span class="endpoint"><span class="ep-method">POST</span> /api/missions</span>
                      <span class="endpoint"><span class="ep-method">GET</span> /api/rockets</span>
                      <span class="endpoint"><span class="ep-method">GET</span> /api/pads</span>
                      <span class="endpoint"><span class="ep-method">GET</span> /api/satellites</span>
                      <span class="endpoint highlight"><span class="ep-method">POST</span> /api/ai/schedule</span>
                      <span class="endpoint"><span class="ep-method">GET</span> /api/alerts</span>
                      <span class="endpoint"><span class="ep-method">GET</span> /api/analytics</span>
                    </div>
                    <div class="node-footer">
                      <span class="tech-badge">OpenAPI 3.0</span>
                      <span class="tech-badge">Jakarta EE</span>
                      <span class="tech-badge">Validation</span>
                      <span class="tech-badge">CORS</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- VERTICAL CONNECTORS 2 -->
            <div class="arch-vconnectors triple">
              @for (i of [1,2,3]; track i) {
                <div class="arch-connector v" [style.--vi]="i">
                  <div class="connector-line"></div>
                  <div class="flow v"><span></span><span></span></div>
                </div>
              }
            </div>

            <!-- ═══ LAYER 3: SERVICES ═══ -->
            <div class="arch-layer layer-3">
              <div class="layer-label">
                <span class="label-icon">⚙️</span>
                <span class="label-text">SERVICE LAYER</span>
                <span class="label-line"></span>
              </div>
              <div class="layer-nodes services">
                <!-- Mission Service -->
                <div class="arch-node orange">
                  <div class="node-bg"></div>
                  <div class="node-border"></div>
                  <div class="node-pulse"></div>
                  <div class="node-content">
                    <div class="node-icon">📋</div>
                    <div class="node-name">Mission</div>
                    <div class="node-sub">CRUD • Payloads</div>
                  </div>
                </div>
                <!-- Rocket Service -->
                <div class="arch-node orange">
                  <div class="node-bg"></div>
                  <div class="node-border"></div>
                  <div class="node-pulse"></div>
                  <div class="node-content">
                    <div class="node-icon">🚀</div>
                    <div class="node-name">Rocket</div>
                    <div class="node-sub">Fleet • Capacity</div>
                  </div>
                </div>
                <!-- AI Scheduling - SPECIAL -->
                <div class="arch-node pink special">
                  <div class="node-bg"></div>
                  <div class="node-border ai-border"></div>
                  <div class="node-pulse ai"></div>
                  <div class="ai-rings">
                    <div class="ai-ring r1"></div>
                    <div class="ai-ring r2"></div>
                    <div class="ai-ring r3"></div>
                  </div>
                  <div class="node-content">
                    <div class="node-icon">🤖</div>
                    <div class="node-name">AI Scheduling</div>
                    <div class="node-sub">Optimization</div>
                  </div>
                  <div class="ai-badge">AI ENGINE</div>
                </div>
                <!-- Analytics Service -->
                <div class="arch-node orange">
                  <div class="node-bg"></div>
                  <div class="node-border"></div>
                  <div class="node-pulse"></div>
                  <div class="node-content">
                    <div class="node-icon">📊</div>
                    <div class="node-name">Analytics</div>
                    <div class="node-sub">KPIs • Reports</div>
                  </div>
                </div>
                <!-- Alert Service -->
                <div class="arch-node orange">
                  <div class="node-bg"></div>
                  <div class="node-border"></div>
                  <div class="node-pulse"></div>
                  <div class="node-content">
                    <div class="node-icon">🚨</div>
                    <div class="node-name">Alerts</div>
                    <div class="node-sub">Monitoring</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- VERTICAL CONNECTORS 3 -->
            <div class="arch-vconnectors five">
              @for (i of [1,2,3,4,5]; track i) {
                <div class="arch-connector v" [style.--vi]="i">
                  <div class="connector-line"></div>
                  <div class="flow v"><span></span><span></span></div>
                </div>
              }
            </div>

            <!-- ═══ LAYER 4: DATA ═══ -->
            <div class="arch-layer layer-4">
              <div class="layer-label">
                <span class="label-icon">🗄️</span>
                <span class="label-text">DATA LAYER</span>
                <span class="label-line"></span>
              </div>
              <div class="layer-nodes">
                <div class="arch-node green wide data-node">
                  <div class="node-bg"></div>
                  <div class="node-border"></div>
                  <div class="node-pulse"></div>
                  <div class="data-flow-bg"></div>
                  <div class="node-content">
                    <div class="node-header">
                      <span class="node-icon">🐬</span>
                      <span class="node-name">MySQL 8.0 + JPA/Hibernate</span>
                      <span class="db-status">● CONNECTED</span>
                    </div>
                    <div class="entities-grid">
                      <div class="entity"><span class="entity-icon">📋</span><span class="entity-name">Mission</span><span class="entity-count">12</span></div>
                      <div class="entity"><span class="entity-icon">🚀</span><span class="entity-name">Rocket</span><span class="entity-count">10</span></div>
                      <div class="entity"><span class="entity-icon">🏗️</span><span class="entity-name">Pad</span><span class="entity-count">6</span></div>
                      <div class="entity"><span class="entity-icon">🛰️</span><span class="entity-name">Satellite</span><span class="entity-count">9</span></div>
                      <div class="entity"><span class="entity-icon">📍</span><span class="entity-name">LaunchSite</span><span class="entity-count">8</span></div>
                      <div class="entity"><span class="entity-icon">🚨</span><span class="entity-name">Alert</span><span class="entity-count">7</span></div>
                      <div class="entity"><span class="entity-icon">📝</span><span class="entity-name">Activity</span><span class="entity-count">5</span></div>
                      <div class="entity"><span class="entity-icon">📦</span><span class="entity-name">Payload</span><span class="entity-count">4</span></div>
                    </div>
                    <div class="db-stats">
                      <div class="db-stat">
                        <span class="stat-val">8</span>
                        <span class="stat-label">Tables</span>
                      </div>
                      <div class="db-stat">
                        <span class="stat-val">45+</span>
                        <span class="stat-label">Columns</span>
                      </div>
                      <div class="db-stat">
                        <span class="stat-val">12</span>
                        <span class="stat-label">Relations</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- AI Scoring Algorithm Card - ULTRA EPIC VERSION -->
          <div class="ai-algorithm-epic">
            <!-- Background Effects -->
            <div class="algo-bg-effects">
              <div class="algo-grid"></div>
              <div class="matrix-rain">
                <div class="matrix-col" style="--mi:1"></div>
                <div class="matrix-col" style="--mi:2"></div>
                <div class="matrix-col" style="--mi:3"></div>
                <div class="matrix-col" style="--mi:4"></div>
                <div class="matrix-col" style="--mi:5"></div>
                <div class="matrix-col" style="--mi:6"></div>
                <div class="matrix-col" style="--mi:7"></div>
                <div class="matrix-col" style="--mi:8"></div>
                <div class="matrix-col" style="--mi:9"></div>
                <div class="matrix-col" style="--mi:10"></div>
              </div>
              <div class="algo-pulse-rings">
                <div class="pulse-ring r1"></div>
                <div class="pulse-ring r2"></div>
                <div class="pulse-ring r3"></div>
                <div class="pulse-ring r4"></div>
              </div>
              <div class="algo-particles">
                <div class="a-particle p1"></div>
                <div class="a-particle p2"></div>
                <div class="a-particle p3"></div>
                <div class="a-particle p4"></div>
                <div class="a-particle p5"></div>
                <div class="a-particle p6"></div>
                <div class="a-particle p7"></div>
                <div class="a-particle p8"></div>
              </div>
              <div class="algo-glow g1"></div>
              <div class="algo-glow g2"></div>
              <div class="algo-glow g3"></div>
              <div class="hologram-lines">
                <div class="holo-line hl1"></div>
                <div class="holo-line hl2"></div>
                <div class="holo-line hl3"></div>
                <div class="holo-line hl4"></div>
                <div class="holo-line hl5"></div>
              </div>
              <div class="neural-network">
                <svg class="neural-svg" viewBox="0 0 900 500" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="neural-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" style="stop-color:#8b5cf6;stop-opacity:0.8" />
                      <stop offset="50%" style="stop-color:#ec4899;stop-opacity:0.8" />
                      <stop offset="100%" style="stop-color:#06b6d4;stop-opacity:0.8" />
                    </linearGradient>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                      <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                    </filter>
                  </defs>
                  <!-- Neural connections -->
                  <path class="neural-path n1" d="M0,250 Q150,100 300,250 T600,250 T900,250" filter="url(#glow)" />
                  <path class="neural-path n2" d="M0,150 Q150,300 300,150 T600,150 T900,150" filter="url(#glow)" />
                  <path class="neural-path n3" d="M0,350 Q150,200 300,350 T600,350 T900,350" filter="url(#glow)" />
                  <path class="neural-path n4" d="M0,200 Q225,350 450,200 T900,200" filter="url(#glow)" />
                  <path class="neural-path n5" d="M0,300 Q225,150 450,300 T900,300" filter="url(#glow)" />
                  <!-- Neural nodes -->
                  <circle class="neural-node nn1" cx="150" cy="180" r="6" filter="url(#glow)" />
                  <circle class="neural-node nn2" cx="300" cy="250" r="8" filter="url(#glow)" />
                  <circle class="neural-node nn3" cx="450" cy="150" r="6" filter="url(#glow)" />
                  <circle class="neural-node nn4" cx="600" cy="300" r="7" filter="url(#glow)" />
                  <circle class="neural-node nn5" cx="750" cy="200" r="6" filter="url(#glow)" />
                </svg>
              </div>
              <div class="energy-beams">
                <div class="energy-beam eb1"></div>
                <div class="energy-beam eb2"></div>
                <div class="energy-beam eb3"></div>
              </div>
            </div>

            <!-- Scanning Border -->
            <div class="scan-border">
              <div class="scan-line scan-top"></div>
              <div class="scan-line scan-right"></div>
              <div class="scan-line scan-bottom"></div>
              <div class="scan-line scan-left"></div>
              <div class="corner-accent ca-tl"></div>
              <div class="corner-accent ca-tr"></div>
              <div class="corner-accent ca-bl"></div>
              <div class="corner-accent ca-br"></div>
            </div>

            <!-- Header -->
            <div class="algo-header-epic">
              <div class="brain-container">
                <div class="brain-hologram"></div>
                <div class="brain-icon">🧠</div>
                <div class="brain-pulse"></div>
                <div class="brain-rings">
                  <div class="b-ring br1"></div>
                  <div class="b-ring br2"></div>
                  <div class="b-ring br3"></div>
                </div>
                <div class="brain-sparks">
                  <span></span><span></span><span></span><span></span>
                </div>
              </div>
              <div class="algo-title-container">
                <div class="algo-badge">
                  <span class="badge-pulse"></span>
                  <span class="badge-icon">⚡</span>
                  POWERED BY AI
                </div>
                <h3 class="algo-title">
                  <span class="title-char" style="--ci:1">M</span><span class="title-char" style="--ci:2">u</span><span class="title-char" style="--ci:3">l</span><span class="title-char" style="--ci:4">t</span><span class="title-char" style="--ci:5">i</span><span class="title-char" style="--ci:6">-</span><span class="title-char" style="--ci:7">F</span><span class="title-char" style="--ci:8">a</span><span class="title-char" style="--ci:9">c</span><span class="title-char" style="--ci:10">t</span><span class="title-char" style="--ci:11">o</span><span class="title-char" style="--ci:12">r</span>
                  <span class="title-space"> </span>
                  <span class="title-char" style="--ci:13">S</span><span class="title-char" style="--ci:14">c</span><span class="title-char" style="--ci:15">o</span><span class="title-char" style="--ci:16">r</span><span class="title-char" style="--ci:17">i</span><span class="title-char" style="--ci:18">n</span><span class="title-char" style="--ci:19">g</span>
                  <span class="title-space"> </span>
                  <span class="title-highlight">Algorithm</span>
                </h3>
                <p class="algo-subtitle">Intelligent launch window optimization engine with real-time neural processing</p>
                <div class="algo-status">
                  <span class="status-dot"></span>
                  <span class="status-text">ACTIVE</span>
                  <span class="status-sep">|</span>
                  <span class="processing-indicator">Processing <span class="dots"><span>.</span><span>.</span><span>.</span></span></span>
                </div>
              </div>
            </div>

            <!-- Live Calculation Display -->
            <div class="live-calc-display">
              <div class="calc-header">
                <span class="calc-icon">💻</span>
                <span class="calc-title">LIVE CALCULATION MATRIX</span>
                <span class="calc-fps">60 FPS</span>
              </div>
              <div class="calc-formula">
                <span class="formula-part">Σ</span>
                <span class="formula-bracket">(</span>
                <span class="formula-var cyan">W<sub>i</sub></span>
                <span class="formula-op">×</span>
                <span class="formula-var purple">F<sub>i</sub></span>
                <span class="formula-bracket">)</span>
                <span class="formula-arrow">→</span>
                <span class="formula-result">SCORE</span>
              </div>
            </div>

            <!-- Scoring Factors -->
            <div class="scoring-factors">
              <!-- Factor 1: Pad Availability -->
              <div class="score-factor cyan">
                <div class="factor-glow"></div>
                <div class="factor-header">
                  <div class="factor-weight">
                    <span class="weight-value">35</span>
                    <span class="weight-percent">%</span>
                  </div>
                  <div class="factor-multiplier">×</div>
                </div>
                <div class="factor-bar">
                  <div class="bar-bg"></div>
                  <div class="bar-fill" style="--fill-width: 87%"></div>
                  <div class="bar-glow"></div>
                  <div class="bar-value">87%</div>
                </div>
                <div class="factor-info">
                  <span class="factor-icon">🏗️</span>
                  <span class="factor-name">Pad Availability</span>
                </div>
                <div class="factor-desc">Launch pad scheduling & maintenance windows</div>
                <div class="factor-score">
                  <span class="score-label">SCORE:</span>
                  <span class="score-value" style="--sv: 30.45">30.45</span>
                </div>
                <div class="factor-data-stream">
                  <span>01</span><span>10</span><span>11</span><span>00</span><span>01</span>
                </div>
              </div>

              <!-- Factor 2: Rocket Readiness -->
              <div class="score-factor purple">
                <div class="factor-glow"></div>
                <div class="factor-header">
                  <div class="factor-weight">
                    <span class="weight-value">30</span>
                    <span class="weight-percent">%</span>
                  </div>
                  <div class="factor-multiplier">×</div>
                </div>
                <div class="factor-bar">
                  <div class="bar-bg"></div>
                  <div class="bar-fill" style="--fill-width: 92%"></div>
                  <div class="bar-glow"></div>
                  <div class="bar-value">92%</div>
                </div>
                <div class="factor-info">
                  <span class="factor-icon">🚀</span>
                  <span class="factor-name">Rocket Readiness</span>
                </div>
                <div class="factor-desc">Vehicle integration & pre-flight status</div>
                <div class="factor-score">
                  <span class="score-label">SCORE:</span>
                  <span class="score-value" style="--sv: 27.60">27.60</span>
                </div>
                <div class="factor-data-stream">
                  <span>11</span><span>01</span><span>00</span><span>11</span><span>10</span>
                </div>
              </div>

              <!-- Factor 3: Payload Utilization -->
              <div class="score-factor pink">
                <div class="factor-glow"></div>
                <div class="factor-header">
                  <div class="factor-weight">
                    <span class="weight-value">20</span>
                    <span class="weight-percent">%</span>
                  </div>
                  <div class="factor-multiplier">×</div>
                </div>
                <div class="factor-bar">
                  <div class="bar-bg"></div>
                  <div class="bar-fill" style="--fill-width: 78%"></div>
                  <div class="bar-glow"></div>
                  <div class="bar-value">78%</div>
                </div>
                <div class="factor-info">
                  <span class="factor-icon">🛰️</span>
                  <span class="factor-name">Payload Utilization</span>
                </div>
                <div class="factor-desc">Mass capacity & fairing volume optimization</div>
                <div class="factor-score">
                  <span class="score-label">SCORE:</span>
                  <span class="score-value" style="--sv: 15.60">15.60</span>
                </div>
                <div class="factor-data-stream">
                  <span>10</span><span>01</span><span>11</span><span>10</span><span>00</span>
                </div>
              </div>

              <!-- Factor 4: Buffer Score -->
              <div class="score-factor green">
                <div class="factor-glow"></div>
                <div class="factor-header">
                  <div class="factor-weight">
                    <span class="weight-value">15</span>
                    <span class="weight-percent">%</span>
                  </div>
                  <div class="factor-multiplier">×</div>
                </div>
                <div class="factor-bar">
                  <div class="bar-bg"></div>
                  <div class="bar-fill" style="--fill-width: 95%"></div>
                  <div class="bar-glow"></div>
                  <div class="bar-value">95%</div>
                </div>
                <div class="factor-info">
                  <span class="factor-icon">⏱️</span>
                  <span class="factor-name">Buffer Score</span>
                </div>
                <div class="factor-desc">Safety margins & contingency windows</div>
                <div class="factor-score">
                  <span class="score-label">SCORE:</span>
                  <span class="score-value" style="--sv: 14.25">14.25</span>
                </div>
                <div class="factor-data-stream">
                  <span>01</span><span>11</span><span>10</span><span>01</span><span>11</span>
                </div>
              </div>
            </div>

            <!-- Processing Animation -->
            <div class="processing-section">
              <div class="process-label">DATA FLOW PIPELINE</div>
              <div class="process-flow">
                <div class="flow-step">
                  <div class="step-glow"></div>
                  <div class="step-icon">📊</div>
                  <div class="step-label">COLLECT</div>
                  <div class="step-progress"><div class="sp-fill"></div></div>
                </div>
                <div class="flow-arrow">
                  <div class="arrow-line"></div>
                  <div class="arrow-particles">
                    <span></span><span></span><span></span>
                  </div>
                </div>
                <div class="flow-step">
                  <div class="step-glow"></div>
                  <div class="step-icon">⚙️</div>
                  <div class="step-label">PROCESS</div>
                  <div class="step-progress"><div class="sp-fill"></div></div>
                </div>
                <div class="flow-arrow">
                  <div class="arrow-line"></div>
                  <div class="arrow-particles">
                    <span></span><span></span><span></span>
                  </div>
                </div>
                <div class="flow-step ai-step">
                  <div class="step-glow"></div>
                  <div class="ai-step-rings">
                    <div class="asr r1"></div>
                    <div class="asr r2"></div>
                  </div>
                  <div class="step-icon">🧠</div>
                  <div class="step-label">AI OPTIMIZE</div>
                  <div class="step-progress"><div class="sp-fill"></div></div>
                </div>
                <div class="flow-arrow">
                  <div class="arrow-line"></div>
                  <div class="arrow-particles">
                    <span></span><span></span><span></span>
                  </div>
                </div>
                <div class="flow-step final">
                  <div class="step-glow"></div>
                  <div class="step-icon">🎯</div>
                  <div class="step-label">OUTPUT</div>
                  <div class="step-progress"><div class="sp-fill"></div></div>
                </div>
              </div>
            </div>

            <!-- Result Section -->
            <div class="result-section">
              <div class="result-container">
                <div class="result-scanner"></div>
                <div class="result-grid-bg"></div>
                <div class="result-content">
                  <div class="result-label">ALGORITHM OUTPUT</div>
                  <div class="result-equation">
                    <span class="eq-part">30.45</span>
                    <span class="eq-op">+</span>
                    <span class="eq-part">27.60</span>
                    <span class="eq-op">+</span>
                    <span class="eq-part">15.60</span>
                    <span class="eq-op">+</span>
                    <span class="eq-part">14.25</span>
                    <span class="eq-equals">=</span>
                    <span class="eq-total">87.90</span>
                  </div>
                  <div class="result-value">
                    <div class="result-icon-container">
                      <div class="result-icon-bg"></div>
                      <span class="result-icon">🚀</span>
                    </div>
                    <div class="result-text-container">
                      <span class="result-text">OPTIMAL LAUNCH WINDOW</span>
                      <span class="result-subtext">CALCULATED SUCCESSFULLY</span>
                    </div>
                  </div>
                  <div class="result-metrics">
                    <div class="r-metric">
                      <div class="rm-icon">🎯</div>
                      <span class="rm-value">87.90%</span>
                      <span class="rm-label">Total Score</span>
                    </div>
                    <div class="r-metric">
                      <div class="rm-icon">⚡</div>
                      <span class="rm-value">&lt;12ms</span>
                      <span class="rm-label">Compute Time</span>
                    </div>
                    <div class="r-metric">
                      <div class="rm-icon">🛡️</div>
                      <span class="rm-value">99.9%</span>
                      <span class="rm-label">Confidence</span>
                    </div>
                    <div class="r-metric">
                      <div class="rm-icon">🔄</div>
                      <span class="rm-value">24/7</span>
                      <span class="rm-label">Uptime</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tech Stack -->
            <div class="algo-tech-stack">
              <div class="tech-stack-label">POWERED BY</div>
              <div class="tech-pills">
                <span class="tech-pill"><span class="tp-icon">🤖</span>Neural Networks</span>
                <span class="tech-pill"><span class="tp-icon">🧩</span>Constraint Solver</span>
                <span class="tech-pill"><span class="tp-icon">🧬</span>Genetic Algorithm</span>
                <span class="tech-pill"><span class="tp-icon">📈</span>Predictive Model</span>
                <span class="tech-pill"><span class="tp-icon">⚡</span>Real-Time Engine</span>
              </div>
            </div>

            <!-- Version Badge -->
            <div class="algo-version">
              <span>v3.2.1</span>
              <span class="version-sep">|</span>
              <span>Neural Core</span>
            </div>
          </div>
        </div>
      </section>

      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <!-- METRICS SECTION                                                             -->
      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <section class="metrics-section">
        <div class="section-container">
          <div class="section-header">
            <div class="section-badge orange">
              <i-lucide name="bar-chart-3" class="w-4 h-4"></i-lucide>
              <span>SYSTEM METRICS</span>
            </div>
            <h2 class="section-title">Built for Scale</h2>
          </div>

          <div class="metrics-grid">
            <div class="big-metric cyan">
              <div class="metric-ring">
                <svg viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" class="ring-bg"/>
                  <circle cx="50" cy="50" r="45" class="ring-fill" style="--percent: 85"/>
                </svg>
                <div class="metric-center">
                  <span class="value">13+</span>
                  <span class="unit">REST</span>
                </div>
              </div>
              <div class="metric-label">API Endpoints</div>
            </div>
            <div class="big-metric purple">
              <div class="metric-ring">
                <svg viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" class="ring-bg"/>
                  <circle cx="50" cy="50" r="45" class="ring-fill" style="--percent: 90"/>
                </svg>
                <div class="metric-center">
                  <span class="value">11</span>
                  <span class="unit">SVCS</span>
                </div>
              </div>
              <div class="metric-label">Backend Services</div>
            </div>
            <div class="big-metric pink">
              <div class="metric-ring">
                <svg viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" class="ring-bg"/>
                  <circle cx="50" cy="50" r="45" class="ring-fill" style="--percent: 75"/>
                </svg>
                <div class="metric-center">
                  <span class="value">8</span>
                  <span class="unit">TBL</span>
                </div>
              </div>
              <div class="metric-label">Database Entities</div>
            </div>
            <div class="big-metric green">
              <div class="metric-ring">
                <svg viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" class="ring-bg"/>
                  <circle cx="50" cy="50" r="45" class="ring-fill" style="--percent: 95"/>
                </svg>
                <div class="metric-center">
                  <span class="value">5</span>
                  <span class="unit">ORBIT</span>
                </div>
              </div>
              <div class="metric-label">Orbit Types Supported</div>
            </div>
          </div>
        </div>
      </section>

      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <!-- FOOTER                                                                      -->
      <!-- ══════════════════════════════════════════════════════════════════════════ -->
      <footer class="presentation-footer">
        <div class="footer-content">
          <div class="footer-brand">
            <span class="brand-logo">🚀</span>
            <span class="brand-name">ASTRANOVA</span>
          </div>
          <div class="footer-tagline">
            Enterprise Aerospace Mission Control Platform
          </div>
          <div class="footer-tech">
            Built with Angular • Spring Boot • Three.js • AI
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    /* ══════════════════════════════════════════════════════════════════════════ */
    /* BASE & VARIABLES                                                            */
    /* ══════════════════════════════════════════════════════════════════════════ */
    :host {
      --cyan: #06b6d4;
      --purple: #8b5cf6;
      --pink: #ec4899;
      --orange: #f59e0b;
      --green: #10b981;
      --dark: #0a0a0f;
      display: block;
    }

    .presentation-page {
      min-height: 100vh;
      background: var(--dark);
      color: white;
      position: relative;
      overflow-x: hidden;
    }

    /* ══════════════════════════════════════════════════════════════════════════ */
    /* COSMIC BACKGROUND                                                           */
    /* ══════════════════════════════════════════════════════════════════════════ */
    .cosmic-bg {
      position: fixed;
      inset: 0;
      z-index: 0;
      overflow: hidden;
    }

    .stars-layer {
      position: absolute;
      inset: 0;
      background-image: 
        radial-gradient(2px 2px at 20px 30px, rgba(255,255,255,0.8), transparent),
        radial-gradient(2px 2px at 40px 70px, rgba(255,255,255,0.6), transparent),
        radial-gradient(1px 1px at 90px 40px, rgba(255,255,255,0.9), transparent),
        radial-gradient(2px 2px at 160px 120px, rgba(255,255,255,0.7), transparent),
        radial-gradient(1px 1px at 230px 80px, rgba(255,255,255,0.5), transparent),
        radial-gradient(2px 2px at 300px 150px, rgba(255,255,255,0.8), transparent);
      background-size: 350px 350px;
      animation: twinkle 8s ease-in-out infinite;
    }
    @keyframes twinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }

    .nebula-layer {
      position: absolute;
      inset: 0;
      background: 
        radial-gradient(ellipse at 20% 50%, rgba(139, 92, 246, 0.15) 0%, transparent 50%),
        radial-gradient(ellipse at 80% 20%, rgba(6, 182, 212, 0.1) 0%, transparent 40%),
        radial-gradient(ellipse at 60% 80%, rgba(236, 72, 153, 0.1) 0%, transparent 40%);
    }

    .grid-layer {
      position: absolute;
      inset: 0;
      background-image: 
        linear-gradient(rgba(6, 182, 212, 0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(6, 182, 212, 0.03) 1px, transparent 1px);
      background-size: 60px 60px;
    }

    .particles-layer {
      position: absolute;
      inset: 0;
    }
    .particle {
      position: absolute;
      width: 4px;
      height: 4px;
      background: var(--cyan);
      border-radius: 50%;
      opacity: 0.6;
      left: calc(var(--i) * 5%);
      top: calc(var(--i) * 4.5%);
      animation: float calc(10s + var(--i) * 0.5s) ease-in-out infinite;
      animation-delay: calc(var(--i) * -0.5s);
      box-shadow: 0 0 10px var(--cyan);
    }
    .particle:nth-child(even) { background: var(--purple); box-shadow: 0 0 10px var(--purple); }
    .particle:nth-child(3n) { background: var(--pink); box-shadow: 0 0 10px var(--pink); }
    @keyframes float {
      0%, 100% { transform: translateY(0) translateX(0); }
      25% { transform: translateY(-20px) translateX(10px); }
      50% { transform: translateY(-10px) translateX(-10px); }
      75% { transform: translateY(-30px) translateX(5px); }
    }

    .orbital-layer {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .orbit {
      position: absolute;
      border: 1px solid rgba(139, 92, 246, 0.1);
      border-radius: 50%;
      animation: orbit-spin 60s linear infinite;
    }
    .orbit-1 { width: 600px; height: 600px; }
    .orbit-2 { width: 900px; height: 900px; animation-duration: 90s; animation-direction: reverse; }
    .orbit-3 { width: 1200px; height: 1200px; animation-duration: 120s; }
    .orbit-dot {
      position: absolute;
      width: 8px;
      height: 8px;
      background: var(--purple);
      border-radius: 50%;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      box-shadow: 0 0 20px var(--purple);
    }
    @keyframes orbit-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

    .glow-layer {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .glow {
      position: absolute;
      width: 600px;
      height: 600px;
      border-radius: 50%;
      filter: blur(150px);
      opacity: 0.3;
      animation: glow-pulse 10s ease-in-out infinite;
    }
    .glow-cyan { background: var(--cyan); top: 10%; left: 10%; }
    .glow-purple { background: var(--purple); top: 50%; right: 10%; animation-delay: -3s; }
    .glow-pink { background: var(--pink); bottom: 10%; left: 30%; animation-delay: -6s; }
    @keyframes glow-pulse { 0%, 100% { opacity: 0.2; transform: scale(1); } 50% { opacity: 0.35; transform: scale(1.1); } }

    /* ══════════════════════════════════════════════════════════════════════════ */
    /* HERO SECTION                                                                */
    /* ══════════════════════════════════════════════════════════════════════════ */
    .hero-section {
      position: relative;
      z-index: 10;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      text-align: center;
    }

    .hero-content {
      max-width: 1000px;
    }

    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 1.25rem;
      background: rgba(6, 182, 212, 0.1);
      border: 1px solid rgba(6, 182, 212, 0.3);
      border-radius: 100px;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.15em;
      color: var(--cyan);
      margin-bottom: 2rem;
      position: relative;
      overflow: hidden;
    }
    .badge-glow {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, transparent, rgba(6, 182, 212, 0.2), transparent);
      animation: badge-shine 3s ease-in-out infinite;
    }
    @keyframes badge-shine { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
    .badge-icon { font-size: 1rem; }
    .badge-version {
      background: var(--cyan);
      color: black;
      padding: 0.125rem 0.5rem;
      border-radius: 100px;
      font-size: 0.65rem;
    }

    .hero-title {
      font-size: clamp(4rem, 15vw, 10rem);
      font-weight: 900;
      line-height: 0.9;
      margin-bottom: 1.5rem;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .title-astra {
      color: white;
      text-shadow: 0 0 60px rgba(255,255,255,0.3);
      letter-spacing: -0.02em;
    }
    .title-nova {
      background: linear-gradient(135deg, var(--cyan), var(--purple), var(--pink));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      filter: drop-shadow(0 0 30px rgba(139, 92, 246, 0.5));
    }

    .hero-subtitle {
      font-size: 1.25rem;
      color: rgba(255,255,255,0.7);
      max-width: 800px;
      margin: 0 auto 3rem;
      line-height: 1.8;
    }
    .hl-cyan { color: var(--cyan); font-weight: 600; }
    .hl-purple { color: var(--purple); font-weight: 600; }
    .hl-pink { color: var(--pink); font-weight: 600; }

    .hero-metrics {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 1.5rem;
      margin-bottom: 4rem;
    }
    .metric-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem 1.5rem;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 16px;
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;
    }
    .metric-card:hover {
      transform: translateY(-4px);
      border-color: rgba(255,255,255,0.2);
      background: rgba(255,255,255,0.05);
    }
    .metric-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .metric-icon.cyan { background: rgba(6, 182, 212, 0.2); color: var(--cyan); }
    .metric-icon.purple { background: rgba(139, 92, 246, 0.2); color: var(--purple); }
    .metric-icon.pink { background: rgba(236, 72, 153, 0.2); color: var(--pink); }
    .metric-icon.green { background: rgba(16, 185, 129, 0.2); color: var(--green); }
    .metric-value { font-size: 1.75rem; font-weight: 800; color: white; }
    .metric-label { font-size: 0.75rem; color: rgba(255,255,255,0.5); text-transform: uppercase; letter-spacing: 0.1em; }

    .scroll-hint {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      color: rgba(255,255,255,0.4);
      font-size: 0.7rem;
      letter-spacing: 0.2em;
      animation: bounce 2s ease-in-out infinite;
    }
    .scroll-mouse {
      width: 24px;
      height: 40px;
      border: 2px solid rgba(255,255,255,0.3);
      border-radius: 12px;
      display: flex;
      justify-content: center;
      padding-top: 8px;
    }
    .scroll-wheel {
      width: 4px;
      height: 8px;
      background: var(--cyan);
      border-radius: 2px;
      animation: scroll-wheel 1.5s ease-in-out infinite;
    }
    @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(8px); } }
    @keyframes scroll-wheel { 0% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; transform: translateY(8px); } }

    .hero-floaters {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
    }
    .floater {
      position: absolute;
      font-size: 2rem;
      animation: floater 20s ease-in-out infinite;
    }
    .sat-1 { top: 20%; left: 10%; animation-delay: 0s; }
    .sat-2 { top: 60%; right: 15%; animation-delay: -7s; }
    .sat-3 { bottom: 20%; left: 20%; animation-delay: -14s; }
    @keyframes floater {
      0%, 100% { transform: translate(0, 0) rotate(0deg); }
      25% { transform: translate(20px, -30px) rotate(10deg); }
      50% { transform: translate(-10px, -20px) rotate(-5deg); }
      75% { transform: translate(15px, 10px) rotate(5deg); }
    }

    /* ══════════════════════════════════════════════════════════════════════════ */
    /* SECTION COMMONS                                                             */
    /* ══════════════════════════════════════════════════════════════════════════ */
    .section-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 2rem;
    }

    .section-header {
      text-align: center;
      margin-bottom: 4rem;
    }

    .section-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.375rem 1rem;
      background: rgba(6, 182, 212, 0.1);
      border: 1px solid rgba(6, 182, 212, 0.3);
      border-radius: 100px;
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.15em;
      color: var(--cyan);
      margin-bottom: 1rem;
    }
    .section-badge.purple { background: rgba(139, 92, 246, 0.1); border-color: rgba(139, 92, 246, 0.3); color: var(--purple); }
    .section-badge.green { background: rgba(16, 185, 129, 0.1); border-color: rgba(16, 185, 129, 0.3); color: var(--green); }
    .section-badge.orange { background: rgba(245, 158, 11, 0.1); border-color: rgba(245, 158, 11, 0.3); color: var(--orange); }

    .section-title {
      font-size: clamp(2rem, 5vw, 3.5rem);
      font-weight: 800;
      color: white;
      margin-bottom: 0.75rem;
    }

    .section-subtitle {
      font-size: 1.125rem;
      color: rgba(255,255,255,0.5);
    }

    /* ══════════════════════════════════════════════════════════════════════════ */
    /* FEATURES SECTION                                                            */
    /* ══════════════════════════════════════════════════════════════════════════ */
    .features-section {
      position: relative;
      z-index: 10;
      padding: 6rem 0;
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .feature-card {
      position: relative;
      padding: 2rem;
      background: rgba(255,255,255,0.02);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 20px;
      overflow: hidden;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    }
    .feature-card:hover {
      transform: translateY(-12px) scale(1.02);
      border-color: var(--accent);
      background: rgba(255,255,255,0.05);
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5), 0 0 60px var(--accent);
    }
    .feature-glow {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    .feature-card:hover .feature-glow { opacity: 1; }
    .feature-shine {
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent);
      transition: none;
    }
    .feature-card:hover .feature-shine {
      animation: shine 0.8s ease forwards;
    }
    @keyframes shine {
      to { left: 100%; }
    }

    .feature-icon {
      width: 72px;
      height: 72px;
      border-radius: 18px;
      background: linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.02));
      border: 2px solid;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1.5rem;
      transition: all 0.3s ease;
    }
    .feature-card:hover .feature-icon {
      transform: scale(1.1) rotate(5deg);
    }
    .icon-emoji {
      font-size: 2rem;
    }

    .feature-title {
      font-size: 1.25rem;
      font-weight: 700;
      color: white;
      margin-bottom: 0.75rem;
    }

    .feature-desc {
      font-size: 0.9rem;
      color: rgba(255,255,255,0.6);
      line-height: 1.7;
      margin-bottom: 1.25rem;
    }

    .feature-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .feature-tag {
      padding: 0.3rem 0.85rem;
      background: rgba(255,255,255,0.03);
      border: 1px solid;
      border-radius: 100px;
      font-size: 0.7rem;
      font-weight: 500;
      transition: all 0.3s ease;
    }
    .feature-card:hover .feature-tag {
      background: rgba(255,255,255,0.08);
    }
    .feature-number {
      position: absolute;
      top: 1rem;
      right: 1.5rem;
      font-size: 4rem;
      font-weight: 900;
      line-height: 1;
      pointer-events: none;
    }

    /* ══════════════════════════════════════════════════════════════════════════ */
    /* TECH SECTION                                                                */
    /* ══════════════════════════════════════════════════════════════════════════ */
    .tech-section {
      position: relative;
      z-index: 10;
      padding: 6rem 0;
      background: linear-gradient(180deg, transparent, rgba(139, 92, 246, 0.03), transparent);
    }

    .tech-categories {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 2rem;
    }

    .tech-category {
      background: rgba(255,255,255,0.02);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 20px;
      overflow: hidden;
    }

    .category-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .category-header.cyan { background: rgba(6, 182, 212, 0.1); color: var(--cyan); }
    .category-header.purple { background: rgba(139, 92, 246, 0.1); color: var(--purple); }
    .category-header.pink { background: rgba(236, 72, 153, 0.1); color: var(--pink); }
    .category-header h3 { font-size: 1rem; font-weight: 700; margin: 0; }
    .category-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: rgba(255,255,255,0.1);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .tech-items {
      padding: 1rem;
    }

    .tech-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.875rem 1rem;
      border-radius: 12px;
      transition: background 0.2s ease;
    }
    .tech-item:hover { background: rgba(255,255,255,0.03); }
    .tech-logo {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      background: rgba(255,255,255,0.05);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
    }
    .tech-info { display: flex; flex-direction: column; gap: 0.125rem; }
    .tech-name { font-weight: 600; color: white; font-size: 0.9rem; }
    .tech-detail { font-size: 0.75rem; color: rgba(255,255,255,0.5); }

    /* ══════════════════════════════════════════════════════════════════════════ */
    /* ARCHITECTURE SECTION                                                        */
    /* ══════════════════════════════════════════════════════════════════════════ */
    .architecture-section {
      position: relative;
      z-index: 10;
      padding: 6rem 0;
    }

    .arch-legend {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 1.5rem;
      margin-bottom: 3rem;
    }
    .legend-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.8rem;
      color: rgba(255,255,255,0.6);
    }
    .dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
    }
    .dot.cyan { background: var(--cyan); box-shadow: 0 0 10px var(--cyan); }
    .dot.purple { background: var(--purple); box-shadow: 0 0 10px var(--purple); }
    .dot.pink { background: var(--pink); box-shadow: 0 0 10px var(--pink); }
    .dot.orange { background: var(--orange); box-shadow: 0 0 10px var(--orange); }
    .dot.green { background: var(--green); box-shadow: 0 0 10px var(--green); }

    .arch-diagram {
      position: relative;
      background: rgba(0,0,0,0.4);
      border: 1px solid rgba(255,255,255,0.15);
      border-radius: 24px;
      padding: 3rem 2rem;
      overflow: hidden;
    }

    /* Diagram Background Effects */
    .diagram-bg-effects {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
    }
    .diagram-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(6, 182, 212, 0.03) 1px, transparent 1px),
        linear-gradient(90deg, rgba(6, 182, 212, 0.03) 1px, transparent 1px);
      background-size: 30px 30px;
    }
    .diagram-glow {
      position: absolute;
      width: 400px;
      height: 400px;
      border-radius: 50%;
      filter: blur(100px);
      opacity: 0.15;
      animation: diagram-glow-pulse 8s ease-in-out infinite;
    }
    .diagram-glow.glow-1 { background: var(--cyan); top: -100px; left: -100px; }
    .diagram-glow.glow-2 { background: var(--purple); bottom: -100px; right: -100px; animation-delay: -4s; }
    @keyframes diagram-glow-pulse {
      0%, 100% { opacity: 0.1; transform: scale(1); }
      50% { opacity: 0.2; transform: scale(1.2); }
    }
    .diagram-particles { position: absolute; inset: 0; }
    .d-particle {
      position: absolute;
      width: 3px;
      height: 3px;
      background: var(--cyan);
      border-radius: 50%;
      left: calc(var(--pi) * 12%);
      top: calc(var(--pi) * 10%);
      animation: d-float calc(8s + var(--pi) * 1s) ease-in-out infinite;
      opacity: 0.4;
    }
    .d-particle:nth-child(even) { background: var(--purple); }
    @keyframes d-float {
      0%, 100% { transform: translate(0, 0); }
      50% { transform: translate(calc(var(--pi) * 3px), -20px); }
    }

    .arch-layer {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      gap: 2rem;
      margin-bottom: 0.5rem;
    }

    .layer-label {
      width: 160px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.1em;
      color: rgba(255,255,255,0.5);
    }
    .label-icon { font-size: 1.25rem; }
    .label-text { white-space: nowrap; }
    .label-line {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, rgba(255,255,255,0.2), transparent);
      margin-left: 0.5rem;
    }

    .layer-nodes {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .layer-nodes.services { gap: 0.75rem; }

    .arch-node {
      position: relative;
      padding: 1.25rem 1.5rem;
      border-radius: 16px;
      text-align: center;
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      min-width: 140px;
      overflow: hidden;
    }
    .node-bg {
      position: absolute;
      inset: 0;
      background: rgba(255,255,255,0.03);
      border-radius: 16px;
      transition: background 0.3s ease;
    }
    .node-border {
      position: absolute;
      inset: 0;
      border-radius: 16px;
      border: 1px solid rgba(255,255,255,0.1);
      transition: all 0.3s ease;
    }
    .node-content {
      position: relative;
      z-index: 2;
    }
    .arch-node:hover {
      transform: translateY(-6px) scale(1.02);
    }
    .arch-node:hover .node-bg {
      background: rgba(255,255,255,0.06);
    }
    .arch-node.active {
      transform: scale(1.05);
    }
    .node-hover-info {
      position: absolute;
      bottom: -25px;
      left: 50%;
      transform: translateX(-50%);
      padding: 0.25rem 0.75rem;
      background: rgba(0,0,0,0.9);
      border-radius: 4px;
      font-size: 0.65rem;
      color: rgba(255,255,255,0.8);
      white-space: nowrap;
      opacity: 0;
      transition: all 0.3s ease;
      pointer-events: none;
    }
    .arch-node:hover .node-hover-info {
      opacity: 1;
      bottom: -30px;
    }

    .arch-node.cyan .node-border { border-color: rgba(6, 182, 212, 0.3); }
    .arch-node.cyan:hover .node-border { border-color: var(--cyan); box-shadow: 0 0 40px rgba(6, 182, 212, 0.3), inset 0 0 20px rgba(6, 182, 212, 0.1); }
    .arch-node.purple .node-border { border-color: rgba(139, 92, 246, 0.3); }
    .arch-node.purple:hover .node-border { border-color: var(--purple); box-shadow: 0 0 40px rgba(139, 92, 246, 0.3), inset 0 0 20px rgba(139, 92, 246, 0.1); }
    .arch-node.pink .node-border { border-color: rgba(236, 72, 153, 0.3); }
    .arch-node.pink:hover .node-border { border-color: var(--pink); box-shadow: 0 0 40px rgba(236, 72, 153, 0.3), inset 0 0 20px rgba(236, 72, 153, 0.1); }
    .arch-node.orange .node-border { border-color: rgba(245, 158, 11, 0.3); }
    .arch-node.orange:hover .node-border { border-color: var(--orange); box-shadow: 0 0 40px rgba(245, 158, 11, 0.3), inset 0 0 20px rgba(245, 158, 11, 0.1); }
    .arch-node.green .node-border { border-color: rgba(16, 185, 129, 0.3); }
    .arch-node.green:hover .node-border { border-color: var(--green); box-shadow: 0 0 40px rgba(16, 185, 129, 0.3), inset 0 0 20px rgba(16, 185, 129, 0.1); }

    .arch-node.wide {
      min-width: 100%;
      max-width: 900px;
      padding: 1.5rem 2rem;
    }

    .arch-node.special .node-bg {
      background: linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(139, 92, 246, 0.15));
    }
    .ai-rings {
      position: absolute;
      inset: -20px;
      pointer-events: none;
    }
    .ai-ring {
      position: absolute;
      inset: 0;
      border: 1px solid rgba(236, 72, 153, 0.2);
      border-radius: 50%;
      animation: ai-ring-pulse 3s ease-out infinite;
    }
    .ai-ring.r2 { animation-delay: 1s; }
    .ai-ring.r3 { animation-delay: 2s; }
    @keyframes ai-ring-pulse {
      0% { transform: scale(0.8); opacity: 0.8; }
      100% { transform: scale(1.5); opacity: 0; }
    }

    .node-pulse {
      position: absolute;
      top: 10px;
      right: 10px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--green);
      animation: node-pulse 2s ease-in-out infinite;
      z-index: 3;
    }
    .node-pulse.ai { background: var(--pink); }
    @keyframes node-pulse {
      0%, 100% { opacity: 1; transform: scale(1); box-shadow: 0 0 0 0 currentColor; }
      50% { opacity: 0.8; transform: scale(1.2); box-shadow: 0 0 10px 2px currentColor; }
    }

    /* API Node Scanner Effect */
    .node-scanner {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 3px;
      background: linear-gradient(90deg, transparent, var(--purple), transparent);
      animation: scanner 3s linear infinite;
    }
    @keyframes scanner {
      0% { transform: translateY(0); opacity: 0; }
      10% { opacity: 1; }
      90% { opacity: 1; }
      100% { transform: translateY(100px); opacity: 0; }
    }

    .api-status, .db-status {
      padding: 0.2rem 0.6rem;
      background: rgba(16, 185, 129, 0.2);
      border-radius: 100px;
      font-size: 0.6rem;
      color: var(--green);
      animation: status-blink 2s ease-in-out infinite;
    }
    @keyframes status-blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.6; }
    }

    .node-icon { font-size: 1.5rem; margin-bottom: 0.5rem; }
    .node-name { font-weight: 700; color: white; font-size: 0.9rem; margin-bottom: 0.25rem; }
    .node-sub { font-size: 0.7rem; color: rgba(255,255,255,0.5); }

    .node-header {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }
    .node-header .node-icon { margin-bottom: 0; }
    .node-header .node-name { margin-bottom: 0; font-size: 1rem; }

    .endpoints-grid {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }
    .endpoint {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.35rem 0.85rem;
      background: rgba(139, 92, 246, 0.1);
      border: 1px solid rgba(139, 92, 246, 0.25);
      border-radius: 6px;
      font-size: 0.7rem;
      font-family: 'Monaco', 'Menlo', monospace;
      color: rgba(255,255,255,0.8);
      transition: all 0.2s ease;
    }
    .endpoint:hover {
      background: rgba(139, 92, 246, 0.2);
      border-color: var(--purple);
      transform: translateY(-2px);
    }
    .endpoint.highlight {
      background: rgba(139, 92, 246, 0.25);
      border-color: var(--purple);
      animation: endpoint-glow 2s ease-in-out infinite;
    }
    @keyframes endpoint-glow {
      0%, 100% { box-shadow: 0 0 5px rgba(139, 92, 246, 0.3); }
      50% { box-shadow: 0 0 15px rgba(139, 92, 246, 0.5); }
    }
    .ep-method {
      padding: 0.1rem 0.35rem;
      background: var(--purple);
      color: white;
      border-radius: 3px;
      font-size: 0.55rem;
      font-weight: 700;
    }

    .node-footer {
      display: flex;
      justify-content: center;
      gap: 0.5rem;
    }
    .tech-badge {
      padding: 0.25rem 0.5rem;
      background: rgba(255,255,255,0.05);
      border-radius: 4px;
      font-size: 0.65rem;
      color: rgba(255,255,255,0.5);
    }

    .ai-badge {
      position: absolute;
      top: -8px;
      right: -8px;
      padding: 0.25rem 0.5rem;
      background: linear-gradient(135deg, var(--pink), var(--purple));
      border-radius: 4px;
      font-size: 0.6rem;
      font-weight: 700;
      color: white;
      letter-spacing: 0.05em;
    }

    .entities-grid {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }
    .entity {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 1rem;
      background: rgba(16, 185, 129, 0.08);
      border: 1px solid rgba(16, 185, 129, 0.2);
      border-radius: 8px;
      transition: all 0.3s ease;
    }
    .entity:hover {
      background: rgba(16, 185, 129, 0.15);
      border-color: var(--green);
      transform: translateY(-3px);
      box-shadow: 0 10px 25px rgba(16, 185, 129, 0.2);
    }
    .entity-icon { font-size: 1rem; }
    .entity-name { font-size: 0.8rem; color: var(--green); font-weight: 600; }
    .entity-count {
      padding: 0.1rem 0.4rem;
      background: rgba(16, 185, 129, 0.2);
      border-radius: 4px;
      font-size: 0.6rem;
      color: var(--green);
      font-weight: 600;
    }

    /* Data Layer Stats */
    .data-flow-bg {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, transparent, rgba(16, 185, 129, 0.03), transparent);
      animation: data-flow-sweep 4s linear infinite;
    }
    @keyframes data-flow-sweep {
      0% { transform: translateX(-100%); }
      100% { transform: translateX(100%); }
    }
    .db-stats {
      display: flex;
      justify-content: center;
      gap: 2rem;
      padding-top: 1rem;
      border-top: 1px solid rgba(255,255,255,0.1);
    }
    .db-stat {
      text-align: center;
    }
    .stat-val {
      display: block;
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--green);
    }
    .stat-label {
      font-size: 0.65rem;
      color: rgba(255,255,255,0.5);
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    /* Connectors */
    .arch-connector {
      position: relative;
    }
    .arch-connector.h {
      width: 50px;
      height: 2px;
    }
    .arch-connector.v {
      width: 2px;
      height: 40px;
    }
    .connector-line {
      position: absolute;
      inset: 0;
      background: linear-gradient(90deg, rgba(6, 182, 212, 0.2), rgba(139, 92, 246, 0.2));
    }
    .arch-connector.v .connector-line {
      background: linear-gradient(180deg, rgba(6, 182, 212, 0.2), rgba(139, 92, 246, 0.2));
    }

    .arch-vconnectors {
      display: flex;
      justify-content: center;
      gap: 180px;
      padding: 0.75rem 0;
      padding-left: 180px;
      position: relative;
      z-index: 1;
    }
    .arch-vconnectors.triple { gap: 120px; }
    .arch-vconnectors.five { gap: 80px; }

    .flow {
      position: absolute;
      display: flex;
      gap: 8px;
    }
    .flow span {
      width: 6px;
      height: 6px;
      background: var(--cyan);
      border-radius: 50%;
      box-shadow: 0 0 10px var(--cyan);
      animation: flow-h 1.2s ease-in-out infinite;
    }
    .flow span:nth-child(2) { animation-delay: 0.15s; background: var(--purple); box-shadow: 0 0 10px var(--purple); }
    .flow span:nth-child(3) { animation-delay: 0.3s; }
    .arch-connector.h .flow { top: -2px; left: 0; }
    .arch-connector.v .flow { 
      left: -2px; 
      top: 0; 
      flex-direction: column; 
      animation-delay: calc(var(--vi) * 0.2s);
    }
    .arch-connector.v .flow span { animation-name: flow-v; }

    @keyframes flow-h {
      0% { transform: translateX(0); opacity: 0; }
      20% { opacity: 1; }
      80% { opacity: 1; }
      100% { transform: translateX(40px); opacity: 0; }
    }
    @keyframes flow-v {
      0% { transform: translateY(0); opacity: 0; }
      20% { opacity: 1; }
      80% { opacity: 1; }
      100% { transform: translateY(35px); opacity: 0; }
    }

    /* ══════════════════════════════════════════════════════════════════════════ */
    /* AI ALGORITHM ULTRA EPIC CARD                                                 */
    /* ══════════════════════════════════════════════════════════════════════════ */
    .ai-algorithm-epic {
      position: relative;
      margin: 4rem auto 0;
      max-width: 950px;
      padding: 3rem;
      background: linear-gradient(135deg, rgba(10, 10, 20, 0.98), rgba(15, 5, 25, 0.98));
      border: 1px solid rgba(139, 92, 246, 0.3);
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 0 80px rgba(139, 92, 246, 0.15), inset 0 0 80px rgba(139, 92, 246, 0.03);
    }

    /* Background Effects */
    .algo-bg-effects { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
    .algo-grid {
      position: absolute; inset: 0;
      background-image: linear-gradient(rgba(139, 92, 246, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(139, 92, 246, 0.03) 1px, transparent 1px);
      background-size: 25px 25px;
      animation: grid-move 20s linear infinite;
    }
    @keyframes grid-move { to { background-position: 25px 25px; } }

    /* Matrix Rain */
    .matrix-rain { position: absolute; inset: 0; opacity: 0.15; }
    .matrix-col {
      position: absolute; top: -100%; width: 2px; height: 200%;
      background: linear-gradient(180deg, transparent, var(--purple), var(--cyan), transparent);
      animation: matrix-fall 3s linear infinite;
      animation-delay: calc(var(--mi) * 0.3s);
    }
    .matrix-col:nth-child(1) { left: 5%; }
    .matrix-col:nth-child(2) { left: 15%; }
    .matrix-col:nth-child(3) { left: 25%; }
    .matrix-col:nth-child(4) { left: 35%; }
    .matrix-col:nth-child(5) { left: 45%; }
    .matrix-col:nth-child(6) { left: 55%; }
    .matrix-col:nth-child(7) { left: 65%; }
    .matrix-col:nth-child(8) { left: 75%; }
    .matrix-col:nth-child(9) { left: 85%; }
    .matrix-col:nth-child(10) { left: 95%; }
    @keyframes matrix-fall { to { transform: translateY(100%); } }

    /* Pulse Rings */
    .algo-pulse-rings { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); }
    .pulse-ring { position: absolute; border: 1px solid rgba(139, 92, 246, 0.3); border-radius: 50%; animation: algo-pulse-expand 4s ease-out infinite; }
    .pulse-ring.r1 { width: 200px; height: 200px; margin: -100px 0 0 -100px; }
    .pulse-ring.r2 { width: 400px; height: 400px; margin: -200px 0 0 -200px; animation-delay: 1s; }
    .pulse-ring.r3 { width: 600px; height: 600px; margin: -300px 0 0 -300px; animation-delay: 2s; }
    .pulse-ring.r4 { width: 800px; height: 800px; margin: -400px 0 0 -400px; animation-delay: 3s; }
    @keyframes algo-pulse-expand { 0% { transform: scale(0.8); opacity: 0.6; } 100% { transform: scale(1.2); opacity: 0; } }

    /* Particles */
    .algo-particles { position: absolute; inset: 0; }
    .a-particle { position: absolute; width: 4px; height: 4px; background: var(--purple); border-radius: 50%; box-shadow: 0 0 15px var(--purple); animation: a-float 8s ease-in-out infinite; }
    .a-particle.p1 { top: 15%; left: 8%; }
    .a-particle.p2 { top: 35%; left: 88%; animation-delay: 1s; background: var(--cyan); box-shadow: 0 0 15px var(--cyan); }
    .a-particle.p3 { top: 65%; left: 15%; animation-delay: 2s; background: var(--pink); box-shadow: 0 0 15px var(--pink); }
    .a-particle.p4 { top: 25%; left: 75%; animation-delay: 3s; }
    .a-particle.p5 { top: 75%; left: 65%; animation-delay: 4s; background: var(--green); box-shadow: 0 0 15px var(--green); }
    .a-particle.p6 { top: 10%; left: 45%; animation-delay: 5s; background: var(--cyan); box-shadow: 0 0 15px var(--cyan); }
    .a-particle.p7 { top: 85%; left: 30%; animation-delay: 6s; background: var(--pink); box-shadow: 0 0 15px var(--pink); }
    .a-particle.p8 { top: 50%; left: 92%; animation-delay: 7s; }
    @keyframes a-float { 0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.4; } 50% { transform: translate(30px, -40px) scale(1.8); opacity: 1; } }

    /* Glows */
    .algo-glow { position: absolute; width: 350px; height: 350px; border-radius: 50%; filter: blur(100px); opacity: 0.25; animation: algo-glow-pulse 6s ease-in-out infinite; }
    .algo-glow.g1 { background: var(--purple); top: -100px; left: -100px; }
    .algo-glow.g2 { background: var(--pink); bottom: -100px; right: -100px; animation-delay: 3s; }
    .algo-glow.g3 { background: var(--cyan); top: 50%; left: 50%; transform: translate(-50%, -50%); width: 400px; height: 400px; opacity: 0.1; animation-delay: 1.5s; }
    @keyframes algo-glow-pulse { 0%, 100% { opacity: 0.15; transform: scale(1); } 50% { opacity: 0.35; transform: scale(1.15); } }

    /* Hologram Lines */
    .hologram-lines { position: absolute; inset: 0; overflow: hidden; }
    .holo-line { position: absolute; left: 0; right: 0; height: 1px; background: linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.5), transparent); animation: holo-scan 4s linear infinite; }
    .holo-line.hl1 { top: 20%; animation-delay: 0s; }
    .holo-line.hl2 { top: 40%; animation-delay: 0.8s; }
    .holo-line.hl3 { top: 60%; animation-delay: 1.6s; }
    .holo-line.hl4 { top: 80%; animation-delay: 2.4s; }
    .holo-line.hl5 { top: 100%; animation-delay: 3.2s; }
    @keyframes holo-scan { 0% { opacity: 0; transform: translateY(-100px); } 50% { opacity: 1; } 100% { opacity: 0; transform: translateY(100px); } }

    /* Neural Network */
    .neural-network { position: absolute; inset: 0; opacity: 0.4; }
    .neural-svg { width: 100%; height: 100%; }
    .neural-path { fill: none; stroke: var(--purple); stroke-width: 1.5; stroke-dasharray: 15 10; animation: neural-flow 4s linear infinite; }
    .neural-path.n2 { stroke: var(--cyan); animation-delay: 0.5s; }
    .neural-path.n3 { stroke: var(--pink); animation-delay: 1s; }
    .neural-path.n4 { stroke: var(--purple); animation-delay: 1.5s; stroke-width: 1; }
    .neural-path.n5 { stroke: var(--cyan); animation-delay: 2s; stroke-width: 1; }
    @keyframes neural-flow { to { stroke-dashoffset: -50; } }
    .neural-node { fill: var(--purple); animation: node-pulse 2s ease-in-out infinite; }
    .neural-node.nn2 { fill: var(--pink); animation-delay: 0.4s; }
    .neural-node.nn3 { fill: var(--cyan); animation-delay: 0.8s; }
    .neural-node.nn4 { fill: var(--purple); animation-delay: 1.2s; }
    .neural-node.nn5 { fill: var(--pink); animation-delay: 1.6s; }
    @keyframes node-pulse { 0%, 100% { r: 6; opacity: 0.6; } 50% { r: 10; opacity: 1; } }

    /* Energy Beams */
    .energy-beams { position: absolute; inset: 0; }
    .energy-beam { position: absolute; height: 2px; background: linear-gradient(90deg, transparent, var(--cyan), var(--purple), transparent); animation: beam-shoot 3s ease-in-out infinite; opacity: 0; }
    .energy-beam.eb1 { top: 30%; left: 0; right: 0; animation-delay: 0s; }
    .energy-beam.eb2 { top: 50%; left: 0; right: 0; animation-delay: 1s; background: linear-gradient(90deg, transparent, var(--pink), var(--purple), transparent); }
    .energy-beam.eb3 { top: 70%; left: 0; right: 0; animation-delay: 2s; }
    @keyframes beam-shoot { 0% { opacity: 0; transform: scaleX(0); } 50% { opacity: 1; transform: scaleX(1); } 100% { opacity: 0; transform: scaleX(0); } }

    /* Scanning Border */
    .scan-border { position: absolute; inset: 0; pointer-events: none; }
    .scan-line { position: absolute; background: linear-gradient(90deg, transparent, var(--purple), transparent); }
    .scan-line.scan-top, .scan-line.scan-bottom { height: 2px; left: 0; right: 0; animation: scan-h 3s linear infinite; }
    .scan-line.scan-top { top: 0; }
    .scan-line.scan-bottom { bottom: 0; animation-delay: 1.5s; }
    .scan-line.scan-left, .scan-line.scan-right { width: 2px; top: 0; bottom: 0; background: linear-gradient(180deg, transparent, var(--cyan), transparent); animation: scan-v 3s linear infinite; }
    .scan-line.scan-left { left: 0; animation-delay: 0.75s; }
    .scan-line.scan-right { right: 0; animation-delay: 2.25s; }
    @keyframes scan-h { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
    @keyframes scan-v { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
    .corner-accent { position: absolute; width: 20px; height: 20px; border: 2px solid var(--purple); }
    .corner-accent.ca-tl { top: 10px; left: 10px; border-right: none; border-bottom: none; }
    .corner-accent.ca-tr { top: 10px; right: 10px; border-left: none; border-bottom: none; }
    .corner-accent.ca-bl { bottom: 10px; left: 10px; border-right: none; border-top: none; }
    .corner-accent.ca-br { bottom: 10px; right: 10px; border-left: none; border-top: none; }

    /* Header */
    .algo-header-epic { position: relative; z-index: 2; display: flex; align-items: center; gap: 1.5rem; margin-bottom: 2rem; }
    .brain-container { position: relative; width: 100px; height: 100px; display: flex; align-items: center; justify-content: center; }
    .brain-hologram { position: absolute; inset: -20px; background: conic-gradient(from 0deg, transparent, var(--purple), transparent, var(--cyan), transparent); border-radius: 50%; animation: holo-spin 8s linear infinite; opacity: 0.3; }
    @keyframes holo-spin { to { transform: rotate(360deg); } }
    .brain-icon { font-size: 3.5rem; animation: brain-float 3s ease-in-out infinite; position: relative; z-index: 2; }
    @keyframes brain-float { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-8px) scale(1.05); } }
    .brain-pulse { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle, rgba(139, 92, 246, 0.4) 0%, transparent 70%); animation: brain-pulse-anim 2s ease-out infinite; }
    @keyframes brain-pulse-anim { 0% { transform: scale(0.8); opacity: 1; } 100% { transform: scale(2.5); opacity: 0; } }
    .brain-rings { position: absolute; inset: -15px; }
    .b-ring { position: absolute; inset: 0; border: 2px solid rgba(139, 92, 246, 0.4); border-radius: 50%; animation: b-ring-spin 10s linear infinite; }
    .b-ring.br1 { border-style: dashed; border-color: var(--purple); }
    .b-ring.br2 { inset: -10px; animation-direction: reverse; animation-duration: 15s; border-color: var(--cyan); }
    .b-ring.br3 { inset: -20px; animation-duration: 20s; border-color: var(--pink); border-style: dotted; }
    @keyframes b-ring-spin { to { transform: rotate(360deg); } }
    .brain-sparks { position: absolute; inset: 0; }
    .brain-sparks span { position: absolute; width: 6px; height: 6px; background: var(--cyan); border-radius: 50%; box-shadow: 0 0 10px var(--cyan); animation: spark-fly 2s ease-out infinite; }
    .brain-sparks span:nth-child(1) { top: 10%; left: 50%; animation-delay: 0s; }
    .brain-sparks span:nth-child(2) { top: 50%; right: 10%; animation-delay: 0.5s; background: var(--purple); box-shadow: 0 0 10px var(--purple); }
    .brain-sparks span:nth-child(3) { bottom: 10%; left: 50%; animation-delay: 1s; background: var(--pink); box-shadow: 0 0 10px var(--pink); }
    .brain-sparks span:nth-child(4) { top: 50%; left: 10%; animation-delay: 1.5s; }
    @keyframes spark-fly { 0% { transform: scale(0); opacity: 1; } 100% { transform: scale(2) translateY(-20px); opacity: 0; } }

    .algo-title-container { flex: 1; }
    .algo-badge { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.3rem 0.9rem; background: linear-gradient(135deg, var(--purple), var(--pink)); border-radius: 100px; font-size: 0.6rem; font-weight: 700; letter-spacing: 0.15em; color: white; margin-bottom: 0.75rem; position: relative; overflow: hidden; }
    .badge-pulse { position: absolute; inset: 0; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent); animation: badge-shine 2s linear infinite; }
    @keyframes badge-shine { to { transform: translateX(200%); } }
    .badge-icon { font-size: 0.8rem; }
    .algo-title { font-size: 1.6rem; font-weight: 800; color: white; margin: 0 0 0.5rem 0; display: flex; flex-wrap: wrap; gap: 0; }
    .title-char { display: inline-block; animation: char-wave 2s ease-in-out infinite; animation-delay: calc(var(--ci) * 0.05s); }
    @keyframes char-wave { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
    .title-space { width: 0.3em; }
    .title-highlight { background: linear-gradient(135deg, var(--cyan), var(--purple), var(--pink)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; font-style: italic; }
    .algo-subtitle { font-size: 0.85rem; color: rgba(255,255,255,0.5); margin: 0 0 0.75rem 0; }
    .algo-status { display: flex; align-items: center; gap: 0.5rem; font-size: 0.7rem; }
    .status-dot { width: 8px; height: 8px; background: var(--green); border-radius: 50%; animation: status-blink 1s ease-in-out infinite; box-shadow: 0 0 10px var(--green); }
    @keyframes status-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
    .status-text { color: var(--green); font-weight: 700; letter-spacing: 0.1em; }
    .status-sep { color: rgba(255,255,255,0.2); }
    .processing-indicator { color: rgba(255,255,255,0.5); }
    .dots span { animation: dot-blink 1.4s infinite; }
    .dots span:nth-child(2) { animation-delay: 0.2s; }
    .dots span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes dot-blink { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }

    /* Live Calc Display */
    .live-calc-display { position: relative; z-index: 2; margin-bottom: 2rem; padding: 1rem 1.5rem; background: rgba(0,0,0,0.4); border: 1px solid rgba(139, 92, 246, 0.2); border-radius: 12px; }
    .calc-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem; }
    .calc-icon { font-size: 1rem; }
    .calc-title { font-size: 0.65rem; font-weight: 700; letter-spacing: 0.15em; color: rgba(255,255,255,0.5); flex: 1; }
    .calc-fps { font-size: 0.6rem; padding: 0.2rem 0.5rem; background: rgba(16, 185, 129, 0.2); border: 1px solid var(--green); border-radius: 4px; color: var(--green); font-weight: 700; }
    .calc-formula { display: flex; align-items: center; justify-content: center; gap: 0.75rem; font-family: 'Courier New', monospace; font-size: 1.1rem; }
    .formula-part { font-size: 1.5rem; font-weight: 700; color: var(--purple); }
    .formula-bracket { color: rgba(255,255,255,0.3); font-size: 1.3rem; }
    .formula-var { font-weight: 700; }
    .formula-var.cyan { color: var(--cyan); }
    .formula-var.purple { color: var(--purple); }
    .formula-var sub { font-size: 0.7rem; }
    .formula-op { color: rgba(255,255,255,0.5); }
    .formula-arrow { color: var(--pink); font-size: 1.2rem; animation: arrow-pulse 1s ease-in-out infinite; }
    @keyframes arrow-pulse { 0%, 100% { opacity: 0.5; transform: translateX(0); } 50% { opacity: 1; transform: translateX(5px); } }
    .formula-result { padding: 0.3rem 0.8rem; background: linear-gradient(135deg, rgba(139, 92, 246, 0.3), rgba(236, 72, 153, 0.3)); border-radius: 6px; font-weight: 700; color: white; }

    /* Scoring Factors */
    .scoring-factors { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.25rem; margin-bottom: 2rem; }
    .score-factor { position: relative; padding: 1.5rem; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; transition: all 0.4s ease; overflow: hidden; }
    .factor-glow { position: absolute; inset: 0; opacity: 0; transition: opacity 0.3s ease; }
    .score-factor.cyan .factor-glow { background: radial-gradient(circle at center, rgba(6, 182, 212, 0.15) 0%, transparent 70%); }
    .score-factor.purple .factor-glow { background: radial-gradient(circle at center, rgba(139, 92, 246, 0.15) 0%, transparent 70%); }
    .score-factor.pink .factor-glow { background: radial-gradient(circle at center, rgba(236, 72, 153, 0.15) 0%, transparent 70%); }
    .score-factor.green .factor-glow { background: radial-gradient(circle at center, rgba(16, 185, 129, 0.15) 0%, transparent 70%); }
    .score-factor:hover { transform: translateY(-6px) scale(1.02); background: rgba(255,255,255,0.04); }
    .score-factor:hover .factor-glow { opacity: 1; }
    .score-factor.cyan:hover { border-color: var(--cyan); box-shadow: 0 20px 50px rgba(6, 182, 212, 0.25); }
    .score-factor.purple:hover { border-color: var(--purple); box-shadow: 0 20px 50px rgba(139, 92, 246, 0.25); }
    .score-factor.pink:hover { border-color: var(--pink); box-shadow: 0 20px 50px rgba(236, 72, 153, 0.25); }
    .score-factor.green:hover { border-color: var(--green); box-shadow: 0 20px 50px rgba(16, 185, 129, 0.25); }

    .factor-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; }
    .factor-weight { display: flex; align-items: baseline; gap: 0.125rem; }
    .weight-value { font-size: 3rem; font-weight: 900; line-height: 1; }
    .weight-percent { font-size: 1.2rem; font-weight: 700; opacity: 0.8; }
    .factor-multiplier { font-size: 1.5rem; color: rgba(255,255,255,0.3); }
    .score-factor.cyan .weight-value, .score-factor.cyan .weight-percent { color: var(--cyan); }
    .score-factor.purple .weight-value, .score-factor.purple .weight-percent { color: var(--purple); }
    .score-factor.pink .weight-value, .score-factor.pink .weight-percent { color: var(--pink); }
    .score-factor.green .weight-value, .score-factor.green .weight-percent { color: var(--green); }

    .factor-bar { position: relative; height: 8px; background: rgba(255,255,255,0.1); border-radius: 4px; margin-bottom: 1rem; overflow: hidden; }
    .bar-bg { position: absolute; inset: 0; background: rgba(255,255,255,0.05); }
    .bar-fill { position: absolute; top: 0; left: 0; height: 100%; width: 0; border-radius: 4px; animation: bar-fill-anim 2s ease-out forwards; }
    .score-factor.cyan .bar-fill { background: linear-gradient(90deg, var(--cyan), rgba(6, 182, 212, 0.3)); box-shadow: 0 0 20px var(--cyan); }
    .score-factor.purple .bar-fill { background: linear-gradient(90deg, var(--purple), rgba(139, 92, 246, 0.3)); box-shadow: 0 0 20px var(--purple); }
    .score-factor.pink .bar-fill { background: linear-gradient(90deg, var(--pink), rgba(236, 72, 153, 0.3)); box-shadow: 0 0 20px var(--pink); }
    .score-factor.green .bar-fill { background: linear-gradient(90deg, var(--green), rgba(16, 185, 129, 0.3)); box-shadow: 0 0 20px var(--green); }
    @keyframes bar-fill-anim { to { width: var(--fill-width); } }
    .bar-glow { position: absolute; top: 0; left: -50px; width: 50px; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent); animation: bar-glow-sweep 2s ease-in-out infinite; }
    @keyframes bar-glow-sweep { 0% { left: -50px; } 100% { left: 100%; } }
    .bar-value { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); font-size: 0.65rem; font-weight: 700; color: white; text-shadow: 0 0 10px rgba(0,0,0,0.5); }

    .factor-info { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem; }
    .factor-icon { font-size: 1.1rem; }
    .factor-name { font-size: 0.95rem; font-weight: 700; color: white; }
    .factor-desc { font-size: 0.7rem; color: rgba(255,255,255,0.4); margin-bottom: 0.75rem; }
    .factor-score { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0.75rem; background: rgba(0,0,0,0.3); border-radius: 8px; margin-bottom: 0.5rem; }
    .score-label { font-size: 0.6rem; color: rgba(255,255,255,0.4); letter-spacing: 0.1em; }
    .score-value { font-size: 1.1rem; font-weight: 900; font-family: 'Courier New', monospace; }
    .score-factor.cyan .score-value { color: var(--cyan); text-shadow: 0 0 15px var(--cyan); }
    .score-factor.purple .score-value { color: var(--purple); text-shadow: 0 0 15px var(--purple); }
    .score-factor.pink .score-value { color: var(--pink); text-shadow: 0 0 15px var(--pink); }
    .score-factor.green .score-value { color: var(--green); text-shadow: 0 0 15px var(--green); }
    .factor-data-stream { display: flex; gap: 0.5rem; font-family: 'Courier New', monospace; font-size: 0.6rem; color: rgba(255,255,255,0.2); }
    .factor-data-stream span { animation: data-flicker 0.5s infinite; }
    .factor-data-stream span:nth-child(2) { animation-delay: 0.1s; }
    .factor-data-stream span:nth-child(3) { animation-delay: 0.2s; }
    .factor-data-stream span:nth-child(4) { animation-delay: 0.3s; }
    .factor-data-stream span:nth-child(5) { animation-delay: 0.4s; }
    @keyframes data-flicker { 0%, 100% { opacity: 0.2; } 50% { opacity: 0.8; } }

    /* Processing Section */
    .processing-section { position: relative; z-index: 2; margin-bottom: 2rem; padding: 1.5rem; background: rgba(0,0,0,0.3); border-radius: 16px; border: 1px solid rgba(255,255,255,0.05); }
    .process-label { text-align: center; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.2em; color: rgba(255,255,255,0.4); margin-bottom: 1rem; }
    .process-flow { display: flex; align-items: center; justify-content: center; gap: 0.75rem; }
    .flow-step { position: relative; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; padding: 1rem 1.25rem; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; transition: all 0.3s ease; }
    .step-glow { position: absolute; inset: 0; border-radius: 12px; opacity: 0; transition: opacity 0.3s ease; background: radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 70%); }
    .flow-step:hover { transform: scale(1.08); border-color: var(--purple); }
    .flow-step:hover .step-glow { opacity: 1; }
    .flow-step.ai-step { background: linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(236, 72, 153, 0.15)); border-color: rgba(139, 92, 246, 0.3); }
    .ai-step-rings { position: absolute; inset: -5px; }
    .asr { position: absolute; inset: 0; border: 1px dashed rgba(139, 92, 246, 0.3); border-radius: 12px; animation: asr-spin 6s linear infinite; }
    .asr.r2 { inset: -8px; animation-direction: reverse; animation-duration: 8s; border-color: rgba(236, 72, 153, 0.3); }
    @keyframes asr-spin { to { transform: rotate(360deg); } }
    .flow-step.final { background: linear-gradient(135deg, rgba(16, 185, 129, 0.2), rgba(6, 182, 212, 0.2)); border-color: rgba(16, 185, 129, 0.3); }
    .step-icon { font-size: 1.75rem; position: relative; z-index: 1; }
    .step-label { font-size: 0.6rem; font-weight: 700; letter-spacing: 0.1em; color: rgba(255,255,255,0.7); position: relative; z-index: 1; }
    .step-progress { width: 100%; height: 3px; background: rgba(255,255,255,0.1); border-radius: 2px; overflow: hidden; margin-top: 0.25rem; }
    .sp-fill { height: 100%; width: 0; background: linear-gradient(90deg, var(--purple), var(--pink)); animation: sp-fill-anim 2s ease-out infinite; }
    @keyframes sp-fill-anim { 0% { width: 0; } 50% { width: 100%; } 100% { width: 0; } }
    .flow-arrow { position: relative; width: 40px; height: 2px; }
    .arrow-line { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(139, 92, 246, 0.4), rgba(236, 72, 153, 0.4)); }
    .arrow-particles { position: absolute; top: -3px; left: 0; display: flex; gap: 6px; }
    .arrow-particles span { width: 8px; height: 8px; background: var(--purple); border-radius: 50%; box-shadow: 0 0 12px var(--purple); animation: arrow-p-flow 1.2s ease-in-out infinite; }
    .arrow-particles span:nth-child(2) { animation-delay: 0.15s; background: var(--pink); box-shadow: 0 0 12px var(--pink); }
    .arrow-particles span:nth-child(3) { animation-delay: 0.3s; background: var(--cyan); box-shadow: 0 0 12px var(--cyan); }
    @keyframes arrow-p-flow { 0% { transform: translateX(0); opacity: 0; } 50% { opacity: 1; } 100% { transform: translateX(35px); opacity: 0; } }

    /* Result Section */
    .result-section { position: relative; z-index: 2; margin-bottom: 1.5rem; }
    .result-container { position: relative; padding: 2rem; background: linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(236, 72, 153, 0.1)); border: 2px solid rgba(139, 92, 246, 0.4); border-radius: 20px; overflow: hidden; }
    .result-scanner { position: absolute; top: 0; left: 0; width: 100%; height: 3px; background: linear-gradient(90deg, transparent, var(--purple), var(--pink), var(--cyan), transparent); animation: result-scan 2.5s linear infinite; }
    @keyframes result-scan { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
    .result-grid-bg { position: absolute; inset: 0; background-image: linear-gradient(rgba(139, 92, 246, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(139, 92, 246, 0.03) 1px, transparent 1px); background-size: 15px 15px; }
    .result-content { position: relative; text-align: center; }
    .result-label { font-size: 0.65rem; font-weight: 600; letter-spacing: 0.25em; color: rgba(255,255,255,0.4); margin-bottom: 1rem; }
    .result-equation { display: flex; align-items: center; justify-content: center; gap: 0.5rem; margin-bottom: 1.5rem; font-family: 'Courier New', monospace; flex-wrap: wrap; }
    .eq-part { font-size: 1rem; font-weight: 700; color: var(--cyan); padding: 0.25rem 0.5rem; background: rgba(6, 182, 212, 0.1); border-radius: 4px; }
    .eq-op { color: rgba(255,255,255,0.4); }
    .eq-equals { font-size: 1.2rem; color: var(--pink); margin: 0 0.5rem; }
    .eq-total { font-size: 1.5rem; font-weight: 900; color: var(--green); padding: 0.3rem 0.75rem; background: rgba(16, 185, 129, 0.2); border: 1px solid var(--green); border-radius: 6px; box-shadow: 0 0 20px rgba(16, 185, 129, 0.3); animation: total-glow 1.5s ease-in-out infinite; }
    @keyframes total-glow { 0%, 100% { box-shadow: 0 0 20px rgba(16, 185, 129, 0.3); } 50% { box-shadow: 0 0 40px rgba(16, 185, 129, 0.5); } }
    .result-value { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-bottom: 1.5rem; }
    .result-icon-container { position: relative; }
    .result-icon-bg { position: absolute; inset: -15px; background: radial-gradient(circle, rgba(139, 92, 246, 0.3) 0%, transparent 70%); animation: icon-bg-pulse 2s ease-in-out infinite; }
    @keyframes icon-bg-pulse { 0%, 100% { transform: scale(1); opacity: 0.5; } 50% { transform: scale(1.3); opacity: 0.8; } }
    .result-icon { font-size: 3rem; position: relative; animation: rocket-launch 2s ease-in-out infinite; }
    @keyframes rocket-launch { 0%, 100% { transform: translateY(0) rotate(-45deg); } 50% { transform: translateY(-10px) rotate(-45deg); } }
    .result-text-container { text-align: left; }
    .result-text { display: block; font-size: 1.6rem; font-weight: 900; background: linear-gradient(135deg, var(--cyan), var(--purple), var(--pink)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; line-height: 1.2; }
    .result-subtext { display: block; font-size: 0.7rem; color: var(--green); letter-spacing: 0.15em; margin-top: 0.25rem; }
    .result-metrics { display: flex; justify-content: center; gap: 2rem; flex-wrap: wrap; }
    .r-metric { text-align: center; padding: 0.75rem 1rem; background: rgba(0,0,0,0.3); border-radius: 10px; min-width: 100px; }
    .rm-icon { font-size: 1.25rem; margin-bottom: 0.25rem; }
    .rm-value { display: block; font-size: 1.3rem; font-weight: 900; color: var(--green); }
    .rm-label { font-size: 0.6rem; color: rgba(255,255,255,0.4); text-transform: uppercase; letter-spacing: 0.1em; }

    /* Tech Stack */
    .algo-tech-stack { position: relative; z-index: 2; text-align: center; margin-bottom: 1rem; }
    .tech-stack-label { font-size: 0.6rem; font-weight: 700; letter-spacing: 0.2em; color: rgba(255,255,255,0.3); margin-bottom: 0.75rem; }
    .tech-pills { display: flex; justify-content: center; flex-wrap: wrap; gap: 0.6rem; }
    .tech-pill { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.5rem 1rem; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 100px; font-size: 0.7rem; font-weight: 500; color: rgba(255,255,255,0.6); transition: all 0.3s ease; }
    .tp-icon { font-size: 0.9rem; }
    .tech-pill:hover { background: rgba(139, 92, 246, 0.15); border-color: var(--purple); color: var(--purple); transform: translateY(-3px); box-shadow: 0 10px 25px rgba(139, 92, 246, 0.2); }

    /* Version Badge */
    .algo-version { position: absolute; bottom: 1rem; right: 1.5rem; font-size: 0.6rem; color: rgba(255,255,255,0.3); display: flex; align-items: center; gap: 0.5rem; }
    .version-sep { opacity: 0.3; }

    @media (max-width: 768px) {
      .scoring-factors { grid-template-columns: 1fr; }
      .process-flow { flex-wrap: wrap; }
      .flow-arrow { display: none; }
      .result-metrics { flex-direction: column; gap: 1rem; }
      .result-equation { font-size: 0.8rem; }
      .algo-header-epic { flex-direction: column; text-align: center; }
      .brain-container { margin-bottom: 1rem; }
    }

    /* ══════════════════════════════════════════════════════════════════════════ */
    /* METRICS SECTION                                                             */
    /* ══════════════════════════════════════════════════════════════════════════ */
    .metrics-section {
      position: relative;
      z-index: 10;
      padding: 6rem 0;
    }

    .metrics-grid {
      display: flex;
      justify-content: center;
      flex-wrap: wrap;
      gap: 2rem;
    }

    .big-metric {
      text-align: center;
    }

    .metric-ring {
      position: relative;
      width: 150px;
      height: 150px;
      margin-bottom: 1rem;
    }
    .metric-ring svg {
      transform: rotate(-90deg);
    }
    .ring-bg {
      fill: none;
      stroke: rgba(255,255,255,0.1);
      stroke-width: 8;
    }
    .ring-fill {
      fill: none;
      stroke-width: 8;
      stroke-linecap: round;
      stroke-dasharray: 283;
      stroke-dashoffset: calc(283 - (283 * var(--percent) / 100));
      transition: stroke-dashoffset 1s ease;
    }
    .big-metric.cyan .ring-fill { stroke: var(--cyan); }
    .big-metric.purple .ring-fill { stroke: var(--purple); }
    .big-metric.pink .ring-fill { stroke: var(--pink); }
    .big-metric.green .ring-fill { stroke: var(--green); }

    .metric-center {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .metric-center .value {
      font-size: 2rem;
      font-weight: 800;
      color: white;
    }
    .metric-center .unit {
      font-size: 0.7rem;
      color: rgba(255,255,255,0.5);
      letter-spacing: 0.1em;
    }
    .big-metric .metric-label {
      font-size: 0.85rem;
      color: rgba(255,255,255,0.6);
    }

    /* ══════════════════════════════════════════════════════════════════════════ */
    /* FOOTER                                                                      */
    /* ══════════════════════════════════════════════════════════════════════════ */
    .presentation-footer {
      position: relative;
      z-index: 10;
      padding: 4rem 2rem;
      text-align: center;
      border-top: 1px solid rgba(255,255,255,0.05);
    }

    .footer-content {
      max-width: 600px;
      margin: 0 auto;
    }

    .footer-brand {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }
    .brand-logo { font-size: 2rem; }
    .brand-name {
      font-size: 1.5rem;
      font-weight: 800;
      background: linear-gradient(135deg, var(--cyan), var(--purple));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .footer-tagline {
      color: rgba(255,255,255,0.5);
      margin-bottom: 0.5rem;
    }

    .footer-tech {
      font-size: 0.8rem;
      color: rgba(255,255,255,0.3);
    }

    /* ══════════════════════════════════════════════════════════════════════════ */
    /* RESPONSIVE                                                                  */
    /* ══════════════════════════════════════════════════════════════════════════ */
    @media (max-width: 768px) {
      .hero-metrics { flex-direction: column; align-items: center; }
      .metric-card { width: 100%; max-width: 300px; }
      .arch-vconnectors { display: none; }
      .layer-label { display: none; }
      .arch-diagram { padding: 1.5rem 1rem; }
      .arch-layer { flex-direction: column; }
      .layer-nodes { flex-direction: column; }
      .arch-connector.h { width: 2px; height: 20px; }
    }
  `]
})
export class PresentationPageComponent implements OnInit {
  selectedNode = signal<string | null>(null);

  endpoints = [
    { method: 'GET', path: '/api/missions', highlight: true },
    { method: 'POST', path: '/api/missions', highlight: false },
    { method: 'GET', path: '/api/rockets', highlight: false },
    { method: 'GET', path: '/api/pads', highlight: false },
    { method: 'GET', path: '/api/satellites', highlight: false },
    { method: 'POST', path: '/api/ai/schedule', highlight: true },
    { method: 'GET', path: '/api/alerts', highlight: false },
    { method: 'GET', path: '/api/analytics', highlight: false }
  ];

  services = [
    { icon: '📋', name: 'Mission', sub: 'CRUD • Payloads', type: 'orange', special: false },
    { icon: '🚀', name: 'Rocket', sub: 'Fleet • Capacity', type: 'orange', special: false },
    { icon: '🤖', name: 'AI Scheduling', sub: 'Optimization', type: 'pink', special: true },
    { icon: '📊', name: 'Analytics', sub: 'KPIs • Reports', type: 'orange', special: false },
    { icon: '🚨', name: 'Alerts', sub: 'Monitoring', type: 'orange', special: false }
  ];

  entities = [
    { icon: '📋', name: 'Mission', fields: '12' },
    { icon: '🚀', name: 'Rocket', fields: '10' },
    { icon: '🏗️', name: 'Pad', fields: '6' },
    { icon: '🛰️', name: 'Satellite', fields: '9' },
    { icon: '📍', name: 'LaunchSite', fields: '8' },
    { icon: '🚨', name: 'Alert', fields: '7' },
    { icon: '📝', name: 'Activity', fields: '5' },
    { icon: '📦', name: 'Payload', fields: '4' }
  ];

  features = [
    {
      emoji: '🤖',
      title: 'AI-Powered Scheduling',
      description: 'Multi-factor optimization algorithm analyzes pad availability, rocket readiness, payload capacity, and buffer requirements to suggest optimal launch windows.',
      color: '#8b5cf6',
      tags: ['Machine Learning', 'Optimization', 'Auto-Book']
    },
    {
      emoji: '🌍',
      title: '3D Globe Visualization',
      description: 'Interactive WebGL-powered globe displaying launch sites, orbital paths, satellite positions, and real-time mission tracking with cinematic animations.',
      color: '#06b6d4',
      tags: ['Three.js', 'WebGL', 'Real-Time']
    },
    {
      emoji: '🚀',
      title: 'Mission Control Center',
      description: 'Comprehensive command dashboard with live telemetry, countdown timers, phase tracking, and system health monitoring for complete situational awareness.',
      color: '#ec4899',
      tags: ['Real-Time', 'Telemetry', 'Monitoring']
    },
    {
      emoji: '📅',
      title: 'Launch Window Management',
      description: 'Gantt-style timeline visualization for mission scheduling with conflict detection, resource allocation, and drag-and-drop window adjustments.',
      color: '#f59e0b',
      tags: ['D3.js', 'Gantt Charts', 'Conflicts']
    },
    {
      emoji: '🛡️',
      title: 'Validation & Safety',
      description: 'Comprehensive constraint checking including payload capacity, pad compatibility, rocket availability, and schedule overlap prevention.',
      color: '#10b981',
      tags: ['Validation', 'Constraints', 'Safety']
    },
    {
      emoji: '📊',
      title: 'Analytics & KPIs',
      description: 'Mission success rates, resource utilization metrics, launch cadence analysis, and predictive insights for operational excellence.',
      color: '#06b6d4',
      tags: ['Analytics', 'Reports', 'Insights']
    }
  ];

  ngOnInit(): void {}

  selectNode(node: string): void {
    this.selectedNode.set(this.selectedNode() === node ? null : node);
  }
}
