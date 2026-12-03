<div align="center">

# 🌌 AstraNova Launch Scheduler

### *Satellite launch scheduling and resource-management prototype*

[![Java](https://img.shields.io/badge/Java-17-orange?style=for-the-badge&logo=openjdk)](https://openjdk.java.net/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-brightgreen?style=for-the-badge&logo=spring)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-blue?style=for-the-badge&logo=mysql)](https://www.mysql.com/)

```ascii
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
```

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

*A Spring Boot project for launch planning, payload constraints, and scheduling experiments*

[Features](#features) · [Architecture](#architecture) · [Run locally](#run-locally) · [API documentation](#api-documentation) · [Current status](#current-status-and-next-work)

</div>

---

## Overview

AstraNova models the planning side of satellite launches: sites, pads, rockets, satellites, mission windows, and payload assignments. It provides a REST backend for recording those resources, detecting scheduling conflicts, checking payload capacity, and comparing candidate windows.

This is a development and demonstration project. The scheduling assistant is a Java heuristic with weighted scores and candidate search. It is not a trained machine-learning model, orbital-mechanics solver, or operational flight-control system.

## Features

| Area | Implemented code |
| :--- | :--- |
| Resource management | Controllers, services, repositories, and JPA models for sites, pads, rockets, and satellites. |
| Missions and payloads | Mission records, status changes, satellite attachment, and payload-capacity checks. |
| Availability | Pad/rocket overlap queries, readiness checks, and candidate-window search. |
| Scheduling assistant | Candidate scoring, explanations, alternatives, and a threshold-based auto-book method. |
| Analytics | KPI, cadence, utilization, and status-distribution endpoints. |
| Local demo | A Spring `demo` profile with sample resources and mission data. |
| API exploration | OpenAPI/Swagger configuration and a checked-in Postman collection. |

These entries describe implementation present in the repository. A feature being implemented does not establish production readiness or a passing end-to-end test run.

## Architecture

```mermaid
flowchart LR
    CLIENT[Swagger / Postman / frontend client] --> API[REST controllers]
    API --> SERVICES[Domain services and scheduling]
    SERVICES --> REPOS[Spring Data JPA repositories]
    REPOS --> DB[(MySQL)]
```

| Layer | Stack |
| :--- | :--- |
| Language and framework | Java 17, Spring Boot 3.2.0 |
| API and persistence | Spring Web, Bean Validation, Spring Data JPA, Hibernate |
| Database | MySQL in the current configuration; PostgreSQL driver also declared |
| Documentation | springdoc-openapi 2.3.0, Postman collection |
| Build and tests | Maven wrapper 3.9.11, JUnit 5, Mockito, H2 test dependency |

```text
src/main/java/com/astranova/launchsys/
  web/          REST endpoints and exception mapping
  service/      Missions, resources, analytics, and scheduling
  repository/   Persistence and overlap queries
  model/        JPA entities and status/orbit types
  dto/          Request and response objects
  config/       OpenAPI, web configuration, and demo seeding
  util/         Time-window and capacity helpers
src/main/resources/    Application configuration and sample SQL
src/test/java/         Service, utility, and context checks
```

### Frontend branch

The default `master` branch contains the backend. An Angular 21 frontend, with Three.js and D3 components, exists on `add-angular-frontend-20261202T200750Z`. It is separate development work and is not represented here as an integrated, validated default-branch dashboard.

To inspect that branch in a separate checkout after cloning:

```bash
git worktree add ../astranova-frontend origin/add-angular-frontend-20261202T200750Z
cd ../astranova-frontend/frontend
npm ci
npm start
```

The branch uses npm 11.3.0 and Angular 21; use a Node.js version supported by that toolchain. Frontend/backend compatibility still needs a repeatable integration check.

## Run locally

Install JDK 17, Git, and a running local MySQL server. The wrapper downloads Maven and dependencies on first use.

```bash
git clone https://github.com/Drekbutnumb/astranova-source.git
cd astranova-source
java -version
bash ./mvnw --version
mysql -u root -p -e 'CREATE DATABASE IF NOT EXISTS launchsys;'
```

Use a local MySQL account with access to `launchsys`. Enter its credentials in your terminal:

```bash
read -rp 'Local MySQL user: ' DB_USERNAME
read -rsp 'Local MySQL password: ' DB_PASSWORD
printf '\n'
export DB_USERNAME DB_PASSWORD
bash ./mvnw spring-boot:run
```

`DB_PASSWORD` is required. `DB_USERNAME` defaults to `astranova` if unset. `DB_URL` optionally overrides the localhost MySQL connection string in `application.properties`. `.env.example` documents these names; Spring Boot does not automatically load a shell `.env` file. Keep any local `.env` untracked and export its values yourself.

The default port is **8081**. Hibernate uses `ddl-auto=update`, and the `demo` profile is active in the checked-in configuration. Use a disposable development schema for demo data. To start without the demo seeder, select another profile, for example:

```bash
SPRING_PROFILES_ACTIVE=local bash ./mvnw spring-boot:run
```

## API documentation

After startup:

- Swagger UI: http://127.0.0.1:8081/swagger-ui.html
- OpenAPI JSON: http://127.0.0.1:8081/api-docs
- Resource routes: `/api/launch-sites`, `/api/pads`, `/api/rockets`, `/api/satellites`, `/api/missions`.
- Analytics: `/api/analytics/kpis`, `/api/analytics/cadence`, `/api/analytics/utilization`, `/api/analytics/status-distribution`.
- Scheduling assistant: `/api/ai/schedule/suggest` and `/api/ai/schedule/autobook`.

Import [the Postman collection](launch-scheduler.postman_collection.json) if useful, and review its base URL against the local port.

## Checks

From the repository root:

```bash
# Mock-based scheduler tests without a running database
bash ./mvnw -Dtest=AiSchedulingServiceTest test

# Full test suite; the context test needs valid database configuration
bash ./mvnw test

# Build an application JAR after configuring the database
bash ./mvnw package
```

On 3 December 2026, a JDK 17 check compiled the source and passed 23 scheduler, mission-service, and time-overlap tests, followed by 3 configuration tests for required credentials and environment overrides. The database-backed application-context test and full frontend integration were not run in that check.

## Current status and next work

The backend contains resource CRUD, mission rules, overlap detection, analytics, and heuristic schedule suggestions. Important limits remain:

- No authentication or authorization layer is supplied by the current Maven dependencies and controllers.
- Candidate scoring simplifies operational planning; it does not model live weather, certified flight constraints, or orbital propagation.
- The auto-book path needs end-to-end verification of payload attachment, concurrency, and resource conflicts.
- Schema management uses Hibernate updates rather than versioned database migrations.
- The separate Angular frontend needs integration checks before it is described as a complete application.

Practical next steps are reproducible database-backed tests, migration management, access controls, and frontend integration. Cross-site synchronization and what-if simulation remain roadmap ideas rather than established capabilities.
