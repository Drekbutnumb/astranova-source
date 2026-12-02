# Launch Scheduler Frontend

Angular 21 frontend for the satellite launch scheduling system. This project was separated from the Drive download; the Java backend lives in a separate project.

## Pages

- `/presentation`: system presentation
- `/command-center`: operations dashboard
- `/demo`: interactive demo

The interface includes a Three.js globe, space visuals, and API-backed launch management features.

## Run locally

Install Node.js compatible with Angular 21 and npm, then run:

```sh
npm ci
npm start
```

Open http://localhost:4200. The development API URLs are configured in `src/environments/environment.ts` and currently point to http://localhost:8082/api and http://localhost:8082/api/ai. Start the Java backend on that port, or change these values to match its configuration. The earlier backend archive defaulted to port 8080.

This extraction does not add an offline backend or replace API calls with sample data. Features that use the API require a compatible backend.

## Build and test

```sh
npm run build
npm test -- --watch=false
```

Build output goes under `dist/`. A build and test run have not yet been verified for this extracted project.

`src/environments/environment.prod.ts` defines relative production API URLs. Check the Angular build configuration before deployment: it currently does not configure an environment file replacement. Configure production environment selection and API hosting together.

## Repository contents

Generated dependencies, Angular caches, IDE state, and nested backup ZIPs were excluded from this extraction. Install dependencies with `npm ci`; `.gitignore` excludes dependencies and build output from Git.
