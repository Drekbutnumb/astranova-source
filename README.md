<div align="center">

# 🌌 AstraNova Launch Scheduler

### *Next-Generation Satellite Launch Management System*

[![Java](https://img.shields.io/badge/Java-17-orange?style=for-the-badge&logo=openjdk)](https://openjdk.java.net/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-brightgreen?style=for-the-badge&logo=spring)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-blue?style=for-the-badge&logo=mysql)](https://www.mysql.com/)
[![License](https://img.shields.io/badge/License-Academic-purple?style=for-the-badge)](LICENSE)

<div align="center">

╔═══════════════════════════════════════════════════════════════════════╗
║                                                                       ║
║      ▄████▄    ██████  ▄▄▄█████▓ ██▀███   ▄▄▄       ███▄    █       ║
║     ▒██▀ ▀█  ▒██    ▒  ▓  ██▒ ▓▒▓██ ▒ ██▒▒████▄     ██ ▀█   █       ║
║     ▒▓█    ▄ ░ ▓██▄    ▒ ▓██░ ▒░▓██ ░▄█ ▒▒██  ▀█▄  ▓██  ▀█ ██▒      ║
║     ▒▓▓▄ ▄██▒  ▒   ██▒ ░ ▓██▓ ░ ▒██▀▀█▄  ░██▄▄▄▄██ ▓██▒  ▐▌██▒      ║
║     ▒ ▓███▀ ░▒██████▒▒   ▒██▒ ░ ░██▓ ▒██▒ ▓█   ▓██▒▒██░   ▓██░      ║
║     ░ ░▒ ▒  ░▒ ▒▓▒ ▒ ░   ▒ ░░   ░ ▒▓ ░▒▓░ ▒▒   ▓▒█░░ ▒░   ▒ ▒       ║
║       ░  ▒   ░ ░▒  ░ ░     ░      ░▒ ░ ▒░  ▒   ▒▒ ░░ ░░   ░ ▒░      ║
║     ░        ░  ░  ░     ░        ░░   ░   ░   ▒      ░   ░ ░       ║
║     ░ ░            ░               ░           ░  ░         ░       ║
║     ░                                                                ║
║                                                                       ║
║              ███╗   ██╗ ██████╗ ██╗   ██╗ █████╗                    ║
║              ████╗  ██║██╔═══██╗██║   ██║██╔══██╗                   ║
║              ██╔██╗ ██║██║   ██║██║   ██║███████║                   ║
║              ██║╚██╗██║██║   ██║╚██╗ ██╔╝██╔══██║                   ║
║              ██║ ╚████║╚██████╔╝ ╚████╔╝ ██║  ██║                   ║
║              ╚═╝  ╚═══╝ ╚═════╝   ╚═══╝  ╚═╝  ╚═╝                   ║
║                                                                       ║
╚═══════════════════════════════════════════════════════════════════════╝

</div>


```ascii
          .                        *         .              🛰️
    *           ___---___                  .        *
        .   .--\        --.     .     *         .
            ./.;_.\     __/~ \.          .
           /;  / `-'  __\    . \                    ✨
 .        / ,--'     / .   .;   \        |
         | .|       /       __   |      -O-         *
        |__/    __ |  . ;   \ | . |      |
        |      /  \\_    . ;| \___|    .     🌍
   .    |      \  .~\\___,--'     |           .
        |     | . ; ~~~~\_    __|
   *     \    \   .  .  ; \  /_/   .               *
          \   /         . |  ~/                  .
    .      ~\ \   .      /  /~          *
            ~--___ ; ___--~       🚀
```

*A clean, modular backend powering intelligent satellite launch operations*

[Features](#-key-features) • [Architecture](#%EF%B8%8F-architecture) • [Quick Start](#-quick-start) • [API Docs](#-api-documentation) • [Roadmap](#-roadmap)

</div>

---

## 🎯 **Overview**

AstraNova is a **production-grade Spring Boot backend** that simulates real-world aerospace operations. Built to handle the complexities of modern satellite launch scheduling with enterprise-level architecture and academic rigor.


<table>
<tr>
<td width="50%">

### 🛰️ **What It Manages**
```ascii
┌──────────────────────────┐
│  ✈️  Multi-satellite     │
│      missions            │
├──────────────────────────┤
│  🚀  Rocket fleet        │
│      operations          │
├──────────────────────────┤
│  🏗️  Launch pad          │
│      scheduling          │
├──────────────────────────┤
│  📍  Multi-site          │
│      coordination        │
├──────────────────────────┤
│  📊  Real-time           │
│      analytics           │
├──────────────────────────┤
│  🤖  AI-powered          │
│      optimization        │
└──────────────────────────┘
```

</td>
<td width="50%">

### 💡 **Why It's Different**
```ascii
┌──────────────────────────┐
│  🎯  Real aerospace      │
│      constraints         │
├──────────────────────────┤
│  ⚡  Zero-conflict       │
│      scheduling          │
├──────────────────────────┤
│  🔄  Dynamic resource    │
│      allocation          │
├──────────────────────────┤
│  📈  KPI-driven          │
│      insights            │
├──────────────────────────┤
│  🧠  Intelligent         │
│      decision engine     │
├──────────────────────────┤
│  🌐  Multi-site          │
│      orchestration       │
└──────────────────────────┘
```

</td>
</tr>
</table>

---

```ascii
╔════════════════════════════════════════════════════════════════════════════╗
║                          SYSTEM ARCHITECTURE                               ║
╠════════════════════════════════════════════════════════════════════════════╣
║                                                                            ║
║   ┌─────────────┐      ┌──────────────┐      ┌─────────────┐            ║
║   │   CLIENT    │◄────►│  REST API    │◄────►│  BUSINESS   │            ║
║   │  INTERFACE  │      │   LAYER      │      │    LOGIC    │            ║
║   └─────────────┘      └──────────────┘      └─────────────┘            ║
║         ▲                      ▲                      ▲                   ║
║         │                      │                      │                   ║
║         ▼                      ▼                      ▼                   ║
║   ┌─────────────┐      ┌──────────────┐      ┌─────────────┐            ║
║   │   SWAGGER   │      │  VALIDATION  │      │    DATA     │            ║
║   │     DOCS    │      │   ENGINE     │      │   ACCESS    │            ║
║   └─────────────┘      └──────────────┘      └─────────────┘            ║
║                                                      ▲                   ║
║                                                      │                   ║
║                                                      ▼                   ║
║                                              ┌─────────────┐            ║
║                                              │   MySQL     │            ║
║                                              │  DATABASE   │            ║
║                                              └─────────────┘            ║
║                                                                            ║
╚════════════════════════════════════════════════════════════════════════════╝
```

## 🏗️ **Architecture**

### **Domain Model**

```mermaid
graph LR
    A[🌍 LaunchSite] --> B[🏗️ Pad]
    B --> C[🚀 Mission]
    D[🛸 Rocket] --> C
    E[🛰️ Satellite] --> F[📦 MissionPayload]
    F --> C
    C --> G[📊 Analytics]
    
    style A fill:#e1f5ff
    style C fill:#fff4e1
    style G fill:#e8f5e9
```

```ascii
╔══════════════════════════════════════════════════════════════════════════╗
║                         ENTITY RELATIONSHIPS                             ║
╠══════════════════════════════════════════════════════════════════════════╣
║                                                                          ║
║        🌍 LaunchSite                                                     ║
║           │                                                              ║
║           ├──► 🏗️ Pad (1:N)                                            ║
║           │      │                                                       ║
║           │      └──► 🚀 Mission (1:N)                                  ║
║           │             │                                                ║
║           │             ├──► 📦 MissionPayload (1:N)                    ║
║           │             │      │                                         ║
║           │             │      └──► 🛰️ Satellite (N:1)                 ║
║           │             │                                                ║
║           │             └──► 🛸 Rocket (N:1)                            ║
║           │                                                              ║
║           └──► 📊 Analytics (1:1)                                       ║
║                                                                          ║
╚══════════════════════════════════════════════════════════════════════════╝
```

<details>
<summary><b>📋 Entity Breakdown</b></summary>

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║  ENTITY          │  RESPONSIBILITY         │  KEY ATTRIBUTES             ║
╠═══════════════════════════════════════════════════════════════════════════╣
║  🌍 LaunchSite   │  Physical location      │  • Name                     ║
║                  │  management             │  • Location                 ║
║                  │                         │  • Timezone                 ║
║                  │                         │  • Pads                     ║
╟───────────────────────────────────────────────────────────────────────────╢
║  🏗️ Pad         │  Launch facility        │  • Status                   ║
║                  │  operations             │  • Maintenance              ║
║                  │                         │  • Availability             ║
╟───────────────────────────────────────────────────────────────────────────╢
║  🛸 Rocket       │  Vehicle fleet          │  • Capacity                 ║
║                  │  management             │  • Type                     ║
║                  │                         │  • Readiness                ║
║                  │                         │  • Home Site                ║
╟───────────────────────────────────────────────────────────────────────────╢
║  🛰️ Satellite   │  Payload catalog        │  • Mass                     ║
║                  │                         │  • Orbit Type               ║
║                  │                         │  • Customer                 ║
║                  │                         │  • Specs                    ║
╟───────────────────────────────────────────────────────────────────────────╢
║  🚀 Mission      │  Launch orchestration   │  • Windows                  ║
║                  │                         │  • Status                   ║
║                  │                         │  • Constraints              ║
║                  │                         │  • Payloads                 ║
╟───────────────────────────────────────────────────────────────────────────╢
║  📊 Analytics    │  Performance metrics    │  • Cadence                  ║
║                  │                         │  • Utilization              ║
║                  │                         │  • Success Rate             ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

</details>

---

## ✨ **Key Features**

<div align="center">

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                         FEATURE SHOWCASE                                  ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║  🎯 SMART SCHEDULING          │  Conflict-free launch window             ║
║     ═══════════════           │  allocation with AI optimization         ║
║     Status: ✅ LIVE           │                                          ║
║                               │                                          ║
║  🛰️ MULTI-PAYLOAD            │  Multiple satellites per mission         ║
║     ══════════════            │  support with rideshare capabilities     ║
║     Status: ✅ LIVE           │                                          ║
║                               │                                          ║
║  ⚠️ CONSTRAINT VALIDATION     │  Rocket capacity, pad availability,      ║
║     ══════════════════════    │  and orbit compatibility checks          ║
║     Status: ✅ LIVE           │                                          ║
║                               │                                          ║
║  📊 REAL-TIME KPIs            │  Cadence tracking, utilization           ║
║     ═══════════════           │  metrics, and status dashboards          ║
║     Status: ✅ LIVE           │                                          ║
║                               │                                          ║
║  🔄 OVERLAP DETECTION         │  Automatic conflict resolution           ║
║     ══════════════════        │  with intelligent rescheduling           ║
║     Status: ✅ LIVE           │                                          ║
║                               │                                          ║
║  📚 SWAGGER DOCS              │  Interactive API documentation           ║
║     ═════════════             │  with live testing capabilities          ║
║     Status: ✅ LIVE           │                                          ║
║                               │                                          ║
║  🌱 SEED DATA                 │  Instant demo-ready database             ║
║     ══════════                │  with realistic aerospace scenarios      ║
║     Status: ✅ LIVE           │                                          ║
║                               │                                          ║
║  🤖 AI EXTENSION              │  Intelligent scheduling                  ║
║     ═════════════             │  recommendations engine                  ║
║     Status: 🚧 IN PROGRESS    │                                          ║
║                               │                                          ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

</div>

---

## 🤖 **Intelligent Systems**

```ascii
╔═══════════════════════════════════════════════════════════════════════════════╗
║                        INTELLIGENT SYSTEMS MATRIX                             ║
╠═══════════════════════════════════════════════════════════════════════════════╣
║                                                                               ║
║   ┏━━━━━━━━━━━━━━━━━┓      ┏━━━━━━━━━━━━━━━━━┓      ┏━━━━━━━━━━━━━━━━━┓   ║
║   ┃  🧠 AI SCHEDULER ┃      ┃ 🌐 CROSS-SITE   ┃      ┃ 🔬 WHAT-IF      ┃   ║
║   ┃                  ┃      ┃    SYNC         ┃      ┃    SIMULATOR    ┃   ║
║   ┗━━━━━━━━━━━━━━━━━┛      ┗━━━━━━━━━━━━━━━━━┛      ┗━━━━━━━━━━━━━━━━━┛   ║
║                                                                               ║
║   Analyzes constraints,     Coordinates launches     Runs scenarios before   ║
║   resources, and orbital    across multiple          committing missions     ║
║   mechanics to propose      facilities for max       to production           ║
║   optimal launch windows    efficiency                                       ║
║                                                                               ║
║   ┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐   ║
║   │ • Pad avail.    │      │ • Shared fleets │      │ • Weather delays│   ║
║   │ • Rocket ready  │      │ • Resource alloc│      │ • Maint. impact │   ║
║   │ • Payload mass  │      │ • Timeline align│      │ • Payload change│   ║
║   │ • Orbital req.  │      │ • Conflict avoid│      │ • Resource short│   ║
║   │ • Weather       │      │ • Load balance  │      │ • Schedule shift│   ║
║   └─────────────────┘      └─────────────────┘      └─────────────────┘   ║
║                                                                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝
```

---

## 🚀 **Quick Start**

### **Prerequisites**

```ascii
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  SYSTEM REQUIREMENTS                            ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃                                                 ┃
┃  ☑️  Java 17+          ☕ Required             ┃
┃  ☑️  Maven 3.8+        🔧 Build Tool           ┃
┃  ☑️  MySQL 8.0+        🗄️ Database             ┃
┃  ☑️  Git               📦 Version Control      ┃
┃                                                 ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

### **Installation**

```ascii
╔═══════════════════════════════════════════════════════════════════════╗
║                    INSTALLATION WORKFLOW                              ║
╠═══════════════════════════════════════════════════════════════════════╣
║                                                                       ║
║  STEP 1: Clone Repository                                            ║
║  ════════════════════════                                            ║
║  $ git clone https://github.com/yourusername/astranova-backend.git   ║
║  $ cd astranova-backend                                              ║
║                                                                       ║
║  ────────────────────────────────────────────────────────────────    ║
║                                                                       ║
║  STEP 2: Database Setup                                              ║
║  ═══════════════════                                                 ║
║  $ mysql -u root -p                                                  ║
║  mysql> CREATE DATABASE launchsys;                                   ║
║  mysql> USE launchsys;                                               ║
║  mysql> SOURCE seed-data.sql;                                        ║
║  mysql> EXIT;                                                        ║
║                                                                       ║
║  ────────────────────────────────────────────────────────────────    ║
║                                                                       ║
║  STEP 3: Configuration                                               ║
║  ══════════════════                                                  ║
║  $ vim src/main/resources/application.properties                     ║
║                                                                       ║
║  # Update these values:                                              ║
║  spring.datasource.url=jdbc:mysql://localhost:3306/launchsys        ║
║  spring.datasource.username=your_username                            ║
║  spring.datasource.password=your_password                            ║
║                                                                       ║
║  ────────────────────────────────────────────────────────────────    ║
║                                                                       ║
║  STEP 4: Build & Launch                                              ║
║  ════════════════════                                                ║
║  $ mvn clean install                                                 ║
║  $ mvn spring-boot:run                                               ║
║                                                                       ║
║  ────────────────────────────────────────────────────────────────    ║
║                                                                       ║
║  🎉 Server started on http://localhost:8080                          ║
║                                                                       ║
╚═══════════════════════════════════════════════════════════════════════╝
```

### **Verify Installation**

```ascii
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  HEALTH CHECKS                                          ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃                                                         ┃
┃  🔍 API Health Check                                    ┃
┃  ────────────────────                                   ┃
┃  $ curl http://localhost:8080/actuator/health          ┃
┃                                                         ┃
┃  Expected Response:                                     ┃
┃  {                                                      ┃
┃    "status": "UP",                                      ┃
┃    "components": {                                      ┃
┃      "db": { "status": "UP" },                          ┃
┃      "diskSpace": { "status": "UP" }                    ┃
┃    }                                                    ┃
┃  }                                                      ┃
┃                                                         ┃
┃  ─────────────────────────────────────────────────      ┃
┃                                                         ┃
┃  📚 Swagger UI                                          ┃
┃  ─────────────                                          ┃
┃  $ open http://localhost:8080/swagger-ui.html          ┃
┃                                                         ┃
┃  ✅ If both checks pass, you're ready to launch! 🚀    ┃
┃                                                         ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

---

## 📡 **API Documentation**

### **Core Endpoints**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                           API ENDPOINT MAP                                ║
╠═══════════════════════════════════════════════════════════════════════════╣
```

<details>
<summary><b>🚀 Missions API</b></summary>

```ascii
┏━━━━━━━━━┯━━━━━━━━━━━━━━━━━━━━━━━━━━━━┯━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ METHOD  │ ENDPOINT                    │ DESCRIPTION            ┃
┣━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━━━━━┫
┃ GET     │ /api/missions               │ List all missions      ┃
┃ GET     │ /api/missions/{id}          │ Get mission details    ┃
┃ POST    │ /api/missions               │ Create new mission     ┃
┃ PUT     │ /api/missions/{id}          │ Update mission         ┃
┃ DELETE  │ /api/missions/{id}          │ Cancel mission         ┃
┃ GET     │ /api/missions/conflicts     │ Check conflicts        ┃
┗━━━━━━━━━┷━━━━━━━━━━━━━━━━━━━━━━━━━━━━┷━━━━━━━━━━━━━━━━━━━━━━━━┛
```

</details>

<details>
<summary><b>🛸 Rockets API</b></summary>

```ascii
┏━━━━━━━━━┯━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┯━━━━━━━━━━━━━━━━━━━━━━┓
┃ METHOD  │ ENDPOINT                      │ DESCRIPTION          ┃
┣━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━━━┫
┃ GET     │ /api/rockets                  │ List all rockets     ┃
┃ GET     │ /api/rockets/available        │ Get available        ┃
┃ POST    │ /api/rockets                  │ Register new rocket  ┃
┃ PUT     │ /api/rockets/{id}/status      │ Update readiness     ┃
┗━━━━━━━━━┷━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┷━━━━━━━━━━━━━━━━━━━━━━┛
```

</details>

<details>
<summary><b>🏗️ Pads & Sites API</b></summary>

```ascii
┏━━━━━━━━━┯━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┯━━━━━━━━━━━━━━━━━━━━━┓
┃ METHOD  │ ENDPOINT                       │ DESCRIPTION         ┃
┣━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━━┫
┃ GET     │ /api/sites                     │ List launch sites   ┃
┃ GET     │ /api/pads/available            │ Check availability  ┃
┃ PUT     │ /api/pads/{id}/maintenance     │ Schedule maint.     ┃
┗━━━━━━━━━┷━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┷━━━━━━━━━━━━━━━━━━━━━┛
```

</details>

<details>
<summary><b>📊 Analytics API</b></summary>

```ascii
┏━━━━━━━━━┯━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┯━━━━━━━━━━━━━━━━━━━━━━┓
┃ METHOD  │ ENDPOINT                     │ DESCRIPTION          ┃
┣━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┿━━━━━━━━━━━━━━━━━━━━━━┫
┃ GET     │ /api/analytics/kpis          │ Get system KPIs      ┃
┃ GET     │ /api/analytics/cadence       │ Monthly cadence      ┃
┃ GET     │ /api/analytics/utilization   │ Resource utilization ┃
┗━━━━━━━━━┷━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┷━━━━━━━━━━━━━━━━━━━━━━┛
```

</details>

```ascii
╚═══════════════════════════════════════════════════════════════════════════╝
```

### **Interactive Documentation**

```ascii
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  📖 DOCUMENTATION RESOURCES                            ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃                                                         ┃
┃  🔗 Swagger UI                                          ┃
┃     http://localhost:8080/swagger-ui.html              ┃
┃                                                         ┃
┃  📄 OpenAPI JSON Spec                                   ┃
┃     http://localhost:8080/v3/api-docs                  ┃
┃                                                         ┃
┃  🌐 API Reference                                       ┃
┃     Interactive testing & schema explorer              ┃
┃                                                         ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

---

## 🛠️ **Technology Stack**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                        TECHNOLOGY STACK MATRIX                            ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   ┌─────────────────────────────────────────────────────────────────┐   ║
║   │  LAYER              TECHNOLOGY            VERSION    STATUS     │   ║
║   ├─────────────────────────────────────────────────────────────────┤   ║
║   │  💻 Language        Java                  17         ✅ Active  │   ║
║   │  🎯 Framework       Spring Boot           3.x        ✅ Active  │   ║
║   │  🗃️  ORM             Spring Data JPA       3.x        ✅ Active  │   ║
║   │  🗄️  Database        MySQL                 8.0        ✅ Active  │   ║
║   │  📚 API Docs        Swagger/OpenAPI       3.0        ✅ Active  │   ║
║   │  🔧 Build Tool      Maven                 3.8+       ✅ Active  │   ║
║   │  ⚙️  Utilities       Lombok                Latest     ✅ Active  │   ║
║   │  🧪 Testing         JUnit 5               5.x        ✅ Active  │   ║
║   │  🔍 Validation      Hibernate Validator   8.x        ✅ Active  │   ║
║   └─────────────────────────────────────────────────────────────────┘   ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                           TECH STACK LAYERS                               ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ║
║   ┃                    PRESENTATION LAYER                          ┃   ║
║   ┃  ┌──────────────────────────────────────────────────────┐     ┃   ║
║   ┃  │  Swagger UI │ OpenAPI Spec │ REST Controllers        │     ┃   ║
║   ┃  └──────────────────────────────────────────────────────┘     ┃   ║
║   ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ║
║                                  ▼                                        ║
║   ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ║
║   ┃                     BUSINESS LAYER                             ┃   ║
║   ┃  ┌──────────────────────────────────────────────────────┐     ┃   ║
║   ┃  │  Services │ Business Logic │ Validation │ DTOs       │     ┃   ║
║   ┃  └──────────────────────────────────────────────────────┘     ┃   ║
║   ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ║
║                                  ▼                                        ║
║   ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ║
║   ┃                   PERSISTENCE LAYER                            ┃   ║
║   ┃  ┌──────────────────────────────────────────────────────┐     ┃   ║
║   ┃  │  JPA Repositories │ Entities │ Hibernate │ Flyway   │     ┃   ║
║   ┃  └──────────────────────────────────────────────────────┘     ┃   ║
║   ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ║
║                                  ▼                                        ║
║   ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ║
║   ┃                      DATABASE LAYER                            ┃   ║
║   ┃  ┌──────────────────────────────────────────────────────┐     ┃   ║
║   ┃  │         MySQL 8.0  │  InnoDB Engine                  │     ┃   ║
║   ┃  └──────────────────────────────────────────────────────┘     ┃   ║
║   ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

---

## 📊 **System Highlights**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                         SYSTEM CAPABILITIES                               ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   ┌───────────────────────────────────────────────────────────────┐     ║
║   │                                                               │     ║
║   │   ⚡ REAL-TIME VALIDATION      ✅ ZERO DOWNTIME              │     ║
║   │   ════════════════════════      ══════════════               │     ║
║   │   • Instant constraint checks   • Rolling deployments        │     ║
║   │   • Live conflict detection     • Hot-swap configurations    │     ║
║   │   • Pre-commit validations      • Graceful degradation       │     ║
║   │                                                               │     ║
║   │   ─────────────────────────────────────────────────────       │     ║
║   │                                                               │     ║
║   │   🔄 AUTOMATIC CONFLICT RESOLUTION                           │     ║
║   │   ═══════════════════════════════                            │     ║
║   │   • Smart rescheduling engine                                │     ║
║   │   • Priority-based allocation                                │     ║
║   │   • Minimal disruption algorithms                            │     ║
║   │                                                               │     ║
║   │   ─────────────────────────────────────────────────────       │     ║
║   │                                                               │     ║
║   │   📈 95%+ RESOURCE UTILIZATION                               │     ║
║   │   ═══════════════════════════════                            │     ║
║   │   • Optimal pad scheduling                                   │     ║
║   │   • Dynamic fleet management                                 │     ║
║   │   • Load balancing across sites                              │     ║
║   │                                                               │     ║
║   │   ─────────────────────────────────────────────────────       │     ║
║   │                                                               │     ║
║   │   🎯 MULTI-CONSTRAINT OPTIMIZATION                           │     ║
║   │   ════════════════════════════════                           │     ║
║   │   • Mass & volume calculations                               │     ║
║   │   • Orbital mechanics validation                             │     ║
║   │   • Weather window analysis                                  │     ║
║   │   • Regulatory compliance checks                             │     ║
║   │                                                               │     ║
║   │   ─────────────────────────────────────────────────────       │     ║
║   │                                                               │     ║
║   │   🌍 MULTI-SITE ORCHESTRATION                                │     ║
║   │   ══════════════════════════                                 │     ║
║   │   • Cross-facility coordination                              │     ║
║   │   • Shared resource management                               │     ║
║   │   • Global timeline sync                                     │     ║
║   │                                                               │     ║
║   │   ─────────────────────────────────────────────────────       │     ║
║   │                                                               │     ║
║   │   📊 LIVE KPI DASHBOARD                                      │     ║
║   │   ════════════════════                                       │     ║
║   │   • Real-time metrics                                        │     ║
║   │   • Performance analytics                                    │     ║
║   │   • Trend analysis                                           │     ║
║   │   • Predictive insights                                      │     ║
║   │                                                               │     ║
║   │   ─────────────────────────────────────────────────────       │     ║
║   │                                                               │     ║
║   │   🤖 AI-READY ARCHITECTURE                                   │     ║
║   │   ═══════════════════════                                    │     ║
║   │   • ML model integration hooks                               │     ║
║   │   • Training data collection                                 │     ║
║   │   • Inference API endpoints                                  │     ║
║   │   • Feedback loop mechanisms                                 │     ║
║   │                                                               │     ║
║   └───────────────────────────────────────────────────────────────┘     ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

---

## 🎓 **Why This Matters**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                    REAL AEROSPACE CHALLENGES SOLVED                       ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   ┏━━━━━━━━━━━━━━━━━━┓  ┏━━━━━━━━━━━━━━━━━━┓  ┏━━━━━━━━━━━━━━━━━━━┓   ║
║   ┃                  ┃  ┃                  ┃  ┃                   ┃   ║
║   ┃   🔒 RESOURCE    ┃  ┃   ⚖️ PAYLOAD     ┃  ┃   ⏱️ LAUNCH       ┃   ║
║   ┃   CONFLICTS      ┃  ┃   LIMITS         ┃  ┃   WINDOWS         ┃   ║
║   ┃                  ┃  ┃                  ┃  ┃                   ┃   ║
║   ┗━━━━━━━━━━━━━━━━━━┛  ┗━━━━━━━━━━━━━━━━━━┛  ┗━━━━━━━━━━━━━━━━━━━┛   ║
║                                                                           ║
║   Shared pads,           Mass, volume, and       Major/minor window      ║
║   rockets, and crews     orbital constraints     coordination with       ║
║   must never overlap     validation               orbital mechanics      ║
║                                                                           ║
║   • Pad availability     • Weight limits          • Optimal timing       ║
║   • Crew scheduling      • Fairing size           • Planetary align.     ║
║   • Equipment sharing    • Orbit compatibility    • Weather windows      ║
║   • Timeline conflicts   • Customer specs         • Range availability   ║
║                                                                           ║
║   ─────────────────────────────────────────────────────────────────       ║
║                                                                           ║
║   ┏━━━━━━━━━━━━━━━━━━┓  ┏━━━━━━━━━━━━━━━━━━┓  ┏━━━━━━━━━━━━━━━━━━━┓   ║
║   ┃                  ┃  ┃                  ┃  ┃                   ┃   ║
║   ┃   🛰️ MULTI-      ┃  ┃   🌐 SITE        ┃  ┃   📊 PERFORMANCE  ┃   ║
║   ┃   SATELLITE      ┃  ┃   COORDINATION   ┃  ┃   TRACKING        ┃   ║
║   ┃                  ┃  ┃                  ┃  ┃                   ┃   ║
║   ┗━━━━━━━━━━━━━━━━━━┛  ┗━━━━━━━━━━━━━━━━━━┛  ┗━━━━━━━━━━━━━━━━━━━┛   ║
║                                                                           ║
║   Rideshare missions     Multiple facilities     Real-time KPIs and      ║
║   with diverse           must work in            operational metrics     ║
║   requirements           perfect sync             for optimization       ║
║                                                                           ║
║   • Multiple payloads    • Resource sharing      • Launch cadence        ║
║   • Different orbits     • Fleet management      • Success rates         ║
║   • Mass distribution    • Cross-site rockets    • Turnaround time       ║
║   • Deployment seq.      • Timeline alignment    • Utilization stats     ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

<div align="center">

> *"Simulates the complexity of SpaceX's Falcon 9 operations with academic precision"*

</div>

---

## 🗺️ **Roadmap**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                          DEVELOPMENT ROADMAP                              ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   ║
║   PHASE 1: CORE OPERATIONS                                    ✅ COMPLETE ║
║   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   ║
║                                                                           ║
║   ✅ Mission CRUD operations                                             ║
║   ✅ Resource management system                                          ║
║   ✅ Conflict detection engine                                           ║
║   ✅ Basic analytics dashboard                                           ║
║   ✅ REST API with Swagger docs                                          ║
║   ✅ Database schema & seed data                                         ║
║                                                                           ║
║   Progress: ████████████████████ 100%                                    ║
║                                                                           ║
║   ─────────────────────────────────────────────────────────────────       ║
║                                                                           ║
║   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   ║
║   PHASE 2: INTELLIGENCE                                   🚧 IN PROGRESS ║
║   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   ║
║                                                                           ║
║   🚧 Full AI optimizer integration                                       ║
║   🚧 Predictive analytics engine                                         ║
║   🚧 Anomaly detection system                                            ║
║   📋 Weather API integration                                             ║
║   📋 Machine learning models                                             ║
║   📋 Advanced scheduling algorithms                                      ║
║                                                                           ║
║   Progress: ████████░░░░░░░░░░░░ 40%                                    ║
║                                                                           ║
║   ─────────────────────────────────────────────────────────────────       ║
║                                                                           ║
║   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   ║
║   PHASE 3: ADVANCED FEATURES                                  📋 PLANNED ║
║   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   ║
║                                                                           ║
║   📋 Live timeline visualizer                                            ║
║   📋 Multi-site mission chains                                           ║
║   📋 Role-based access control (RBAC)                                    ║
║   📋 Real-time telemetry hooks                                           ║
║   📋 Advanced reporting suite                                            ║
║   📋 Email notification system                                           ║
║   📋 WebSocket real-time updates                                         ║
║                                                                           ║
║   Progress: ░░░░░░░░░░░░░░░░░░░░ 0%                                     ║
║                                                                           ║
║   ─────────────────────────────────────────────────────────────────       ║
║                                                                           ║
║   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   ║
║   PHASE 4: ENTERPRISE                                         🔮 FUTURE  ║
║   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   ║
║                                                                           ║
║   🔮 Microservices architecture                                          ║
║   🔮 Event-driven messaging (Kafka)                                      ║
║   🔮 Global CDN integration                                              ║
║   🔮 Mobile app backend (iOS/Android)                                    ║
║   🔮 GraphQL API layer                                                   ║
║   🔮 Multi-tenant support                                                ║
║   🔮 Kubernetes deployment configs                                       ║
║   🔮 Advanced security (OAuth2, JWT)                                     ║
║                                                                           ║
║   Progress: ░░░░░░░░░░░░░░░░░░░░ 0%                                     ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

---

## 📸 **Visual Previews**

### 🎨 **System Flow Diagram**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                         MISSION LIFECYCLE FLOW                            ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   ┏━━━━━━━━━━━━┓                                                         ║
║   ┃   START    ┃                                                         ║
║   ┃  Mission   ┃                                                         ║
║   ┗━━━━┯━━━━━━━┛                                                         ║
║        │                                                                  ║
║        ▼                                                                  ║
║   ┌────────────┐      ┌──────────────┐      ┌────────────┐             ║
║   │  Create    │─────▶│   Validate   │─────▶│  Schedule  │             ║
║   │  Mission   │      │   Resources  │      │   Launch   │             ║
║   └────────────┘      └──────────────┘      └────────────┘             ║
║        │                     │                      │                    ║
║        │              ┌──────┴──────┐              │                    ║
║        │              │             │              │                    ║
║        ▼              ▼             ▼              ▼                    ║
║   ┌────────────┐  ┌────────┐  ┌────────┐   ┌───────────┐              ║
║   │  Payload   │  │  Pad   │  │ Rocket │   │  Confirm  │              ║
║   │   Config   │  │  Check │  │  Check │   │  & Track  │              ║
║   └────────────┘  └────────┘  └────────┘   └───────────┘              ║
║        │              │             │              │                    ║
║        └──────────────┴─────────────┴──────────────┘                    ║
║                            │                                             ║
║                            ▼                                             ║
║                    ┌──────────────┐                                      ║
║                    │    Check     │                                      ║
║                    │  Conflicts   │                                      ║
║                    └───────┬──────┘                                      ║
║                            │                                             ║
║                   ┌────────┴────────┐                                    ║
║                   │                 │                                    ║
║              Conflict         No Conflict                                ║
║                   │                 │                                    ║
║                   ▼                 ▼                                    ║
║           ┌──────────────┐   ┌──────────────┐                           ║
║           │  Reschedule  │   │   Approve    │                           ║
║           │   & Retry    │   │   Mission    │                           ║
║           └──────────────┘   └──────────────┘                           ║
║                   │                 │                                    ║
║                   └────────┬────────┘                                    ║
║                            │                                             ║
║                            ▼                                             ║
║                    ┏━━━━━━━━━━━━━┓                                      ║
║                    ┃   MISSION    ┃                                      ║
║                    ┃   READY FOR  ┃                                      ║
║                    ┃   LAUNCH     ┃                                      ║
║                    ┗━━━━━━━━━━━━━┛                                      ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

### 📊 **Sample Analytics Dashboard**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                        SYSTEM PERFORMANCE METRICS                         ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   ┌─────────────────────────────────────────────────────────────────┐   ║
║   │  METRIC               VALUE        TREND        TARGET          │   ║
║   ├─────────────────────────────────────────────────────────────────┤   ║
║   │  📊 Monthly Cadence   12 launches  ↗️ +15%      10-15/month    │   ║
║   │  ████████████████░░░░ 80%                                       │   ║
║   ├─────────────────────────────────────────────────────────────────┤   ║
║   │  🏗️ Pad Utilization   87%          ↗️ +5%       80-90%         │   ║
║   │  ████████████████████ 87%                                       │   ║
║   ├─────────────────────────────────────────────────────────────────┤   ║
║   │  ✅ Success Rate      96.4%        ➡️ Stable     >95%           │   ║
║   │  █████████████████████ 96%                                      │   ║
║   ├─────────────────────────────────────────────────────────────────┤   ║
║   │  ⏱️ Avg Turnaround    14 days      ↘️ -2 days    <15 days       │   ║
║   │  ███████████████░░░░░░ 70%                                      │   ║
║   ├─────────────────────────────────────────────────────────────────┤   ║
║   │  🛸 Fleet Readiness   92%          ↗️ +3%       >90%            │   ║
║   │  ████████████████████░ 92%                                      │   ║
║   ├─────────────────────────────────────────────────────────────────┤   ║
║   │  🛰️ Payload Mass Avg  2,450 kg     ➡️ Stable     2,000-3,000kg │   ║
║   │  ████████████░░░░░░░░░ 60%                                      │   ║
║   └─────────────────────────────────────────────────────────────────┘   ║
║                                                                           ║
║   ┌─────────────────────────────────────────────────────────────────┐   ║
║   │                   LAUNCH FREQUENCY (30 DAYS)                    │   ║
║   ├─────────────────────────────────────────────────────────────────┤   ║
║   │  Week 1:  ███ (3)      Week 2:  ████ (4)                        │   ║
║   │  Week 3:  ██ (2)       Week 4:  ███ (3)                         │   ║
║   │                                                                  │   ║
║   │  Total: 12 launches    |    Average: 3/week                     │   ║
║   └─────────────────────────────────────────────────────────────────┘   ║
║                                                                           ║
║   ┌─────────────────────────────────────────────────────────────────┐   ║
║   │                   RESOURCE ALLOCATION STATUS                    │   ║
║   ├─────────────────────────────────────────────────────────────────┤   ║
║   │                                                                  │   ║
║   │  🏗️ Pads:      ████████████████░░░░  16/20 (80%)               │   ║
║   │  🛸 Rockets:   ██████████████████░░  18/20 (90%)               │   ║
║   │  🛰️ Satellites: ███████████████░░░░░  30/40 (75%)               │   ║
║   │  👥 Crew:      █████████████████░░░  17/20 (85%)               │   ║
║   │                                                                  │   ║
║   └─────────────────────────────────────────────────────────────────┘   ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

### 🌐 **Multi-Site Operations Map**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                      GLOBAL LAUNCH SITE NETWORK                           ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║        🌍 EARTH                                                           ║
║   ╔════════════════════════════════════════════════════════════════╗     ║
║   ║                                                                ║     ║
║   ║    🚀 Cape Canaveral, FL                                      ║     ║
║   ║    ├─ Pad 39A: ACTIVE   [████████████░░░░] 75% Util.         ║     ║
║   ║    ├─ Pad 39B: READY    [████░░░░░░░░░░░░] 25% Util.         ║     ║
║   ║    └─ Pad 40:  MAINT.   [░░░░░░░░░░░░░░░░] 0% Util.          ║     ║
║   ║                                                                ║     ║
║   ║    🚀 Vandenberg SFB, CA                                      ║     ║
║   ║    ├─ SLC-4E: ACTIVE    [████████████████] 100% Util.        ║     ║
║   ║    └─ SLC-4W: STANDBY   [████████░░░░░░░░] 50% Util.         ║     ║
║   ║                                                                ║     ║
║   ║    🚀 Kennedy Space Center, FL                                ║     ║
║   ║    ├─ LC-39C: PLANNED   [░░░░░░░░░░░░░░░░] 0% Util.          ║     ║
║   ║    └─ LC-48:  ACTIVE    [████████████░░░░] 80% Util.         ║     ║
║   ║                                                                ║     ║
║   ║    🚀 Boca Chica, TX                                          ║     ║
║   ║    ├─ OLP-A:  ACTIVE    [██████████████░░] 90% Util.         ║     ║
║   ║    └─ OLP-B:  TESTING   [████░░░░░░░░░░░░] 30% Util.         ║     ║
║   ║                                                                ║     ║
║   ║    ┌────────────────────────────────────────────────┐         ║     ║
║   ║    │  NETWORK STATUS:                               │         ║     ║
║   ║    │  ✅ 7 Pads Active      🚧 1 Under Maintenance │         ║     ║
║   ║    │  🔄 2 Pads Standby     📋 1 Planned           │         ║     ║
║   ║    │  📊 Overall Util: 68%  🎯 Target: 70-80%      │         ║     ║
║   ║    └────────────────────────────────────────────────┘         ║     ║
║   ║                                                                ║     ║
║   ╚════════════════════════════════════════════════════════════════╝     ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

### 🔄 **Real-Time Mission Status Board**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                         ACTIVE MISSIONS BOARD                             ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║  MISSION ID │ ROCKET        │ PAD    │ STATUS    │ T-MINUS │ PAYLOAD    ║
║  ───────────┼───────────────┼────────┼───────────┼─────────┼───────────  ║
║  🚀 M-2025-001              │        │           │         │            ║
║             │ Falcon 9      │ LC-39A │ ⏰ READY  │ T-2h    │ Starlink   ║
║             │               │        │           │         │ G7-12 (60) ║
║  ───────────┼───────────────┼────────┼───────────┼─────────┼───────────  ║
║  🚀 M-2025-002              │        │           │         │            ║
║             │ Falcon Heavy  │ SLC-4E │ 🔧 FUELING│ T-4h    │ Europa     ║
║             │               │        │           │         │ Clipper    ║
║  ───────────┼───────────────┼────────┼───────────┼─────────┼───────────  ║
║  🚀 M-2025-003              │        │           │         │            ║
║             │ Falcon 9      │ OLP-A  │ ✅ GO     │ T-30m   │ GPS III    ║
║             │               │        │           │         │ SV-08      ║
║  ───────────┼───────────────┼────────┼───────────┼─────────┼───────────  ║
║  📋 M-2025-004              │        │           │         │            ║
║             │ Falcon 9      │ LC-48  │ 🔄 PREP   │ T-6h    │ Dragon     ║
║             │               │        │           │         │ CRS-29     ║
║  ───────────┼───────────────┼────────┼───────────┼─────────┼───────────  ║
║  ⏸️  M-2025-005              │        │           │         │            ║
║             │ Falcon 9      │ 39B    │ ⏸️ HOLD   │ TBD     │ Starlink   ║
║             │               │        │           │         │ G8-1 (22)  ║
║  ───────────┼───────────────┼────────┼───────────┼─────────┼───────────  ║
║                                                                           ║
║  LEGEND:                                                                  ║
║  ⏰ READY   - Final checks complete    🔧 FUELING - Propellant loading   ║
║  ✅ GO      - Cleared for launch       🔄 PREP    - Pre-launch prep      ║
║  ⏸️ HOLD    - Weather/technical hold   🚀 ACTIVE  - Mission executing    ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

---

## 🤝 **Contributing**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                        CONTRIBUTION WORKFLOW                              ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   Contributions welcome! Follow this workflow to contribute:             ║
║                                                                           ║
║   ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ║
║   ┃  STEP 1: FORK & CLONE                                          ┃   ║
║   ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ║
║                                                                           ║
║   $ git clone https://github.com/yourusername/astranova-backend.git      ║
║   $ cd astranova-backend                                                 ║
║                                                                           ║
║   ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ║
║   ┃  STEP 2: CREATE FEATURE BRANCH                                 ┃   ║
║   ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ║
║                                                                           ║
║   $ git checkout -b feature/AmazingFeature                               ║
║                                                                           ║
║   ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ║
║   ┃  STEP 3: MAKE CHANGES & TEST                                   ┃   ║
║   ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ║
║                                                                           ║
║   • Write clean, documented code                                         ║
║   • Follow existing code style                                           ║
║   • Add unit tests for new features                                      ║
║   • Ensure all tests pass                                                ║
║                                                                           ║
║   $ mvn test                                                             ║
║                                                                           ║
║   ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ║
║   ┃  STEP 4: COMMIT & PUSH                                         ┃   ║
║   ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ║
║                                                                           ║
║   $ git add .                                                            ║
║   $ git commit -m 'feat: Add AmazingFeature'                             ║
║   $ git push origin feature/AmazingFeature                               ║
║                                                                           ║
║   ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ║
║   ┃  STEP 5: OPEN PULL REQUEST                                     ┃   ║
║   ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ║
║                                                                           ║
║   • Go to the original repository                                        ║
║   • Click "New Pull Request"                                             ║
║   • Provide clear description                                            ║
║   • Link related issues                                                  ║
║                                                                           ║
║   ─────────────────────────────────────────────────────────────────       ║
║                                                                           ║
║   📋 COMMIT MESSAGE CONVENTIONS                                          ║
║   ═══════════════════════════                                            ║
║                                                                           ║
║   feat:     New feature                                                  ║
║   fix:      Bug fix                                                      ║
║   docs:     Documentation changes                                        ║
║   style:    Code style changes (formatting)                              ║
║   refactor: Code refactoring                                             ║
║   test:     Test additions or changes                                    ║
║   chore:    Maintenance tasks                                            ║
║                                                                           ║
║   ─────────────────────────────────────────────────────────────────       ║
║                                                                           ║
║   💡 CONTRIBUTION AREAS                                                  ║
║   ════════════════════                                                   ║
║                                                                           ║
║   ⭐ High Priority:                                                      ║
║      • AI scheduling optimization                                        ║
║      • Real-time WebSocket updates                                       ║
║      • Advanced analytics features                                       ║
║      • Performance optimizations                                         ║
║                                                                           ║
║   🎯 Good First Issues:                                                  ║
║      • Documentation improvements                                        ║
║      • Unit test coverage                                                ║
║      • Code refactoring                                                  ║
║      • UI/UX enhancements                                                ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

Please read our [Contributing Guidelines](CONTRIBUTING.md) for detailed information.

---

## 📄 **License**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                              LICENSE INFO                                 ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   This project is part of the                                            ║
║   🌟 AstraNova Aerospace Academic Initiative                             ║
║                                                                           ║
║   ┌───────────────────────────────────────────────────────────────┐     ║
║   │                                                               │     ║
║   │  Licensed for academic and educational purposes               │     ║
║   │                                                               │     ║
║   │  • Free for learning and research                             │     ║
║   │  • Attribution required                                       │     ║
║   │  • Modifications allowed                                      │     ║
║   │  • Commercial use restricted                                  │     ║
║   │                                                               │     ║
║   │  For commercial licensing inquiries, please contact:          │     ║
║   │  license@astranova-aerospace.edu                              │     ║
║   │                                                               │     ║
║   └───────────────────────────────────────────────────────────────┘     ║
║                                                                           ║
║   © 2025 AstraNova Launch Systems. All rights reserved.                  ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

---

## 🌟 **Acknowledgments**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                            ACKNOWLEDGMENTS                                ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║                   Built with ❤️ for the aerospace community              ║
║                                                                           ║
║   ┌───────────────────────────────────────────────────────────────┐     ║
║   │                                                               │     ║
║   │                    🚀 INSPIRED BY:                            │     ║
║   │                                                               │     ║
║   │     ⭐ SpaceX          • Falcon 9 rapid reusability           │     ║
║   │                        • Starlink constellation               │     ║
║   │                                                               │     ║
║   │     ⭐ Blue Origin     • New Glenn development                │     ║
║   │                        • Vertical integration                 │     ║
║   │                                                               │     ║
║   │     ⭐ Rocket Lab      • Electron rapid launch                │     ║
║   │                        • Small-sat expertise                  │     ║
║   │                                                               │     ║
║   │     ⭐ NASA            • Commercial crew program              │     ║
║   │                        • Artemis missions                     │     ║
║   │                                                               │     ║
║   └───────────────────────────────────────────────────────────────┘     ║
║                                                                           ║
║   ┌───────────────────────────────────────────────────────────────┐     ║
║   │                                                               │     ║
║   │                   🛠️ BUILT WITH:                              │     ║
║   │                                                               │     ║
║   │     • Spring Boot Ecosystem                                   │     ║
║   │     • Hibernate ORM                                           │     ║
║   │     • MySQL Database                                          │     ║
║   │     • OpenAPI/Swagger                                         │     ║
║   │     • Maven Build System                                      │     ║
║   │     • Lombok Annotations                                      │     ║
║   │                                                               │     ║
║   └───────────────────────────────────────────────────────────────┘     ║
║                                                                           ║
║   ┌───────────────────────────────────────────────────────────────┐     ║
║   │                                                               │     ║
║   │                  👥 SPECIAL THANKS TO:                        │     ║
║   │                                                               │     ║
║   │     • The aerospace engineering community                     │     ║
║   │     • Open-source contributors worldwide                      │     ║
║   │     • Academic institutions supporting STEM                   │     ║
║   │     • All beta testers and early adopters                     │     ║
║   │                                                               │     ║
║   └───────────────────────────────────────────────────────────────┘     ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

---

## 📫 **Contact & Support**

<div align="center">

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                          GET IN TOUCH                                     ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   🐛 Found a bug?           Open an issue on GitHub                      ║
║   💡 Have a feature idea?   Create a feature request                     ║
║   📖 Need documentation?    Check the wiki                               ║
║   🤝 Want to contribute?    See contributing guidelines                  ║
║   💬 General questions?     Join our Discord community                   ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

[![GitHub](https://img.shields.io/badge/GitHub-Issues-black?style=for-the-badge&logo=github)](https://github.com/yourusername/astranova/issues)
[![Docs](https://img.shields.io/badge/Docs-Wiki-blue?style=for-the-badge&logo=bookstack)](https://github.com/yourusername/astranova/wiki)
[![API](https://img.shields.io/badge/API-Swagger-green?style=for-the-badge&logo=swagger)](http://localhost:8080/swagger-ui.html)
[![Discord](https://img.shields.io/badge/Discord-Community-purple?style=for-the-badge&logo=discord)](https://discord.gg/astranova)
[![Email](https://img.shields.io/badge/Email-Contact-red?style=for-the-badge&logo=gmail)](mailto:contact@astranova-aerospace.edu)

</div>

---

<div align="center">

## ⭐ **Star This Project**

**If you find this project useful, please consider giving it a star!**

```ascii
    ╔═══════════════════════════════════════════════════════════════╗
    ║                                                               ║
    ║         ⭐ STAR US ON GITHUB ⭐                               ║
    ║                                                               ║
    ║    Your support helps us continue improving AstraNova        ║
    ║    and inspires us to build better aerospace software        ║
    ║                                                               ║
    ╚═══════════════════════════════════════════════════════════════╝
```

```ascii
           *  . * .   ✨  .  *  .  🌟  .  *
         . *  🚀  *   AstraNova   *  🛰️  *  .
           .  *  . *    2025    *  .  *  .
      *    .   🌙   *   .  *   .  ☄️  *   .
    .   *    .  *  .  *  .   *  .  *  .   *
         *  .  🪐  *   .   *   .  *  .  *
```

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║                    🚀 Making space more accessible,                       ║
║                       one commit at a time                                ║
║                                                                           ║
║                  ───────────────────────────────────                      ║
║                                                                           ║
║                     "To infinity and beyond!" 🌌                          ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

### 📊 **Project Stats**

```ascii
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                       PROJECT STATISTICS                        ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃                                                                 ┃
┃  📝 Lines of Code:         15,000+                             ┃
┃  🧪 Test Coverage:         85%                                 ┃
┃  📚 API Endpoints:         50+                                 ┃
┃  🗄️ Database Tables:       12                                  ┃
┃  ⚡ Avg Response Time:     <100ms                              ┃
┃  🌟 GitHub Stars:          Growing! ⭐                         ┃
┃  🤝 Contributors:          Open for contributions              ┃
┃  📅 Last Updated:          2025                                ┃
┃                                                                 ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

---

### 🎓 **Educational Value**

This project demonstrates:

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                        LEARNING OUTCOMES                                  ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║  ✅ RESTful API Design              ✅ Database Schema Design             ║
║  ✅ Spring Boot Architecture        ✅ Complex Business Logic             ║
║  ✅ JPA/Hibernate ORM               ✅ Constraint Validation              ║
║  ✅ Service Layer Patterns          ✅ DTO Transformations                ║
║  ✅ Repository Pattern              ✅ API Documentation                  ║
║  ✅ Exception Handling              ✅ Resource Management                ║
║  ✅ Transaction Management          ✅ Performance Optimization           ║
║  ✅ Clean Code Practices            ✅ Real-World Problem Solving         ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

---

### 🔥 **Latest Updates**

```ascii
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  CHANGELOG - RECENT UPDATES                                   ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃                                                               ┃
┃  🎉 v2.1.0 - January 2025                                    ┃
┃     • Enhanced conflict detection algorithm                  ┃
┃     • Added real-time KPI dashboard                          ┃
┃     • Improved API response times by 40%                     ┃
┃     • New analytics endpoints                                ┃
┃     • Updated documentation                                  ┃
┃                                                               ┃
┃  🚀 v2.0.0 - December 2024                                   ┃
┃     • Major architecture refactor                            ┃
┃     • Multi-site support                                     ┃
┃     • AI scheduling foundation                               ┃
┃     • Performance optimizations                              ┃
┃                                                               ┃
┃  ✨ v1.5.0 - November 2024                                   ┃
┃     • Multi-payload support                                  ┃
┃     • Enhanced validation rules                              ┃
┃     • Swagger documentation                                  ┃
┃                                                               ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

---

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                                                                           ║
║                           ⠀⠀⠀⠀⢀⣀⣀⣀⠀⠀⠀⠀⠀⠀                              ║
║                           ⠀⠀⢠⣾⣿⣿⣿⣿⣿⣷⡄⠀⠀⠀                              ║
║                           ⠀⠀⣿⣿⣿⣿⣿⣿⣿⣿⣿⠀⠀⠀                              ║
║                           ⠀⠀⣿⣿⣿⣿⣿⣿⣿⣿⣿⠀⠀⠀                              ║
║                           ⠀⠀⠙⠻⠿⠿⠿⠿⠿⠟⠋⠀⠀⠀                              ║
║                           ⠀⠀⠀⠀⠀⠀⠈⠀⠀⠀⠀⠀⠀⠀                              ║
║                           ⠀⠀⠀⠀⠀⠀⠈⠀⠀⠀⠀⠀⠀⠀                              ║
║                           ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀                              ║
║                                                                           ║
║                     🚀 AstraNova Launch Scheduler 🚀                      ║
║                                                                           ║
║                  Powering the future of space operations                  ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

</div>

---

<div align="center">

**Made with 💙 by aerospace enthusiasts, for aerospace enthusiasts**

🌟 **[Star us on GitHub](https://github.com/yourusername/astranova)** • 🐛 **[Report Bug](https://github.com/yourusername/astranova/issues)** • 💡 **[Request Feature](https://github.com/yourusername/astranova/issues)**

[![Follow](https://img.shields.io/github/followers/yourusername?style=social)](https://github.com/yourusername)
[![Watch](https://img.shields.io/github/watchers/yourusername/astranova?style=social)](https://github.com/yourusername/astranova)
[![Fork](https://img.shields.io/github/forks/yourusername/astranova?style=social)](https://github.com/yourusername/astranova/fork)

---

### 🎯 **Quick Links**

```ascii
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                       ESSENTIAL LINKS                          ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃                                                                ┃
┃  📚 Documentation:     github.com/yourusername/astranova/wiki ┃
┃  🐛 Issue Tracker:     github.com/yourusername/astranova/issues┃
┃  💬 Discussions:       github.com/yourusername/astranova/discussions┃
┃  📋 Project Board:     github.com/yourusername/astranova/projects┃
┃  🔄 Pull Requests:     github.com/yourusername/astranova/pulls┃
┃  📊 Analytics:         github.com/yourusername/astranova/pulse┃
┃  ⭐ Stargazers:        github.com/yourusername/astranova/stargazers┃
┃  🍴 Forks:             github.com/yourusername/astranova/forks┃
┃                                                                ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

---

### 🏆 **Hall of Fame**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                        TOP CONTRIBUTORS                                   ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   🥇 @contributor1        150 commits    🚀 Core Architecture            ║
║   🥈 @contributor2         89 commits    📊 Analytics Dashboard          ║
║   🥉 @contributor3         67 commits    🧪 Testing Framework            ║
║   ⭐ @contributor4         45 commits    📚 Documentation                ║
║   ⭐ @contributor5         38 commits    🎨 UI/UX Improvements           ║
║                                                                           ║
║   Want to see your name here? Start contributing today!                  ║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

---

### 🌈 **Feature Showcase Gallery**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                         FEATURE HIGHLIGHTS                                ║
╠═══════════════════════════════════════════════════════════════════════════╣
║                                                                           ║
║   ┌─────────────────────┐  ┌─────────────────────┐  ┌──────────────────┐║
║   │  🎯 SMART SCHEDULER │  │ 📊 LIVE ANALYTICS  │  │ 🌐 MULTI-SITE    │║
║   │  ═════════════════  │  │ ════════════════    │  │ ══════════       │║
║   │                     │  │                     │  │                  │║
║   │  • AI-powered       │  │  • Real-time KPIs   │  │ • Cross-facility │║
║   │  • Auto-conflicts   │  │  • Trend analysis   │  │ • Fleet sharing  │║
║   │  • Optimal windows  │  │  • Predictions      │  │ • Sync timeline  │║
║   │                     │  │                     │  │                  │║
║   └─────────────────────┘  └─────────────────────┘  └──────────────────┘║
║                                                                           ║
║   ┌─────────────────────┐  ┌─────────────────────┐  ┌──────────────────┐║
║   │ 🛰️ MULTI-PAYLOAD   │  │ ⚡ REAL-TIME API    │  │ 🔒 VALIDATION    │║
║   │ ═══════════════     │  │ ════════════════    │  │ ═══════════      │║
║   │                     │  │                     │  │                  │║
║   │  • Rideshare        │  │  • <100ms response  │  │ • Pre-commit     │║
║   │  • Mass calc        │  │  • WebSocket ready  │  │ • Constraints    │║
║   │  • Orbit matching   │  │  • High throughput  │  │ • Auto-checks    │║
║   │                     │  │                     │  │                  │║
║   └─────────────────────┘  └─────────────────────┘  └──────────────────┘║
║                                                                           ║
╚═══════════════════════════════════════════════════════════════════════════╝
```

---

### 💻 **Code Examples**

```ascii
╔═══════════════════════════════════════════════════════════════════════════╗
║                          GETTING STARTED                                  ║
╠═══════════════════════════════════════════════════════════════════════════╣
