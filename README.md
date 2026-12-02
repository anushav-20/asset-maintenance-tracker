# Engineering Asset and Maintenance Tracker — Priority-Ranked Maintenance Worklist

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=white) ![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)

A full-stack equipment maintenance system that records assets, maintenance history, service schedules, breakdowns and technician assignments. A priority engine ranks every asset so maintenance teams know what to act on first instead of scanning spreadsheets.

> **Stack:** React · TypeScript · Node.js · Express · PostgreSQL · Zod · Vite

---

## Contents

- [Why I built this](#why-i-built-this)
- [Screenshots](#screenshots)
- [Features](#features)
- [How it works](#how-it-works)
- [Quick start](#quick-start)
- [API](#api)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [Testing](#testing)
- [Security](#security)
- [Deployment](#deployment)
- [Configuration](#configuration)
- [Extending the project](#extending-the-project)
- [Future improvements](#future-improvements)
- [Further documentation](#further-documentation)

---

## Why I built this

The problem this project addresses, and the approach it takes:

- **A scoring engine you can read:** breakdown state, recent breakdown frequency and overdue service combine into one priority tier.
- **Consistent status:** logging a breakdown flips the asset's status and completing the request flips it back, with no double entry.
- **Business logic isolated** in `services/priorityEngine.ts`, apart from the Express routes.

## Screenshots

No screenshots have been added yet. Run the app (see [Quick start](#quick-start)) to see the worklist.

## Features

| Area | What it does |
| --- | --- |
| **Schema** | Normalised tables for users, assets, spare parts, maintenance requests and service records |
| **Search** | Filter assets by category, status or free-text name and tag search |
| **Priority engine** | Scores each asset from breakdown frequency over the last 90 days, how overdue its scheduled service is, and its current status, then maps the score to critical, high, medium or low |
| **Status sync** | A breakdown request sets the asset to `breakdown`; completing it sets it back to `operational` |
| **Validation** | Zod-validated write endpoints with structured error handling |

## How it works

The worklist endpoint gathers facts per asset and runs them through the scoring engine.

```mermaid
flowchart TD
    REQ([GET /api/maintenance/priority-worklist]) --> Q[Query per asset:<br/>breakdowns in last 90 days,<br/>next scheduled service date]
    Q --> PE[priorityEngine.ts<br/>score = status + breakdown count + overdue]
    PE --> T{Score maps to tier}
    T --> C[critical]
    T --> H[high]
    T --> M[medium]
    T --> L[low]
    C --> OUT([Ranked worklist])
    H --> OUT
    M --> OUT
    L --> OUT
```

1. `services/priorityEngine.ts` scores an asset on three factors (breakdown state, breakdown count in the recent window, overdue scheduled service); the points add up to a score that maps to a priority tier.
2. `/api/maintenance/priority-worklist` gathers the breakdown count and next scheduled due date per asset, feeds them through the engine and returns a ranked list. It is the dashboard's main view.
3. Posting a breakdown-type request sets the asset to `breakdown`; marking it completed sets it back to `operational`.

## Quick start

Requires **Node.js** and **PostgreSQL**.

### Database

Create a PostgreSQL database and set `DATABASE_URL` in `backend/.env` (copy `backend/.env.example`).

### Backend

```bash
cd backend
npm install
npm run migrate     # creates the tables
npm run dev
```

Server runs on `http://localhost:4001`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs on `http://localhost:5173`.

## API

Base URL `http://localhost:4001`.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/assets?search=&category=&status=` | Search and filter assets |
| PATCH | `/api/assets/:id/status` | Update an asset's status directly |
| POST | `/api/maintenance` | Log a maintenance request (scheduled or breakdown) |
| PATCH | `/api/maintenance/:id/status` | Update a request's status; completion syncs the asset's status |
| GET | `/api/maintenance/priority-worklist` | Ranked worklist across all active assets |
| GET | `/api/maintenance/asset/:assetId/history` | Full service history for one asset |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` (in `backend/`) | Start the API with `ts-node-dev` and auto-restart |
| `npm run build` (in `backend/`) | Compile TypeScript to `dist/` |
| `npm start` (in `backend/`) | Run the compiled server |
| `npm run migrate` (in `backend/`) | Create the database tables |
| `npm run dev` (in `frontend/`) | Vite dev server on port 5173 |
| `npm run build` (in `frontend/`) | Type-check and build the frontend |
| `npm run preview` (in `frontend/`) | Serve the production build locally |

## Project structure

```
asset-maintenance-tracker/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   ├── migrate.ts        # Creates all tables
│   │   │   └── pool.ts           # PostgreSQL connection pool
│   │   ├── routes/
│   │   │   ├── assets.ts         # Asset search and status
│   │   │   └── maintenance.ts    # Requests, worklist, history
│   │   ├── services/
│   │   │   └── priorityEngine.ts # Scoring and tiers
│   │   └── server.ts             # Express app
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── App.tsx               # Worklist and asset UI
    │   ├── index.css
    │   └── main.tsx
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    └── vite.config.ts
```

## Architecture

- Routes (`routes/`) handle HTTP and validation; the scoring logic is in `services/priorityEngine.ts` and does not import Express.
- `db/pool.ts` is the only place that opens a PostgreSQL connection.
- The schema has five tables: users, assets, spare parts, maintenance requests and service records.

More detail in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Testing

There are **no automated tests yet**. `priorityEngine.ts` is a separate module with no Express imports, which is what makes it easy to unit test; adding that suite (for example with Vitest or Jest) is the first item under [Future improvements](#future-improvements).

## Security

What the code does and does not do:

- There is **no authentication** on this API; every endpoint is open. The `users` table exists in the schema but no login flow is implemented.
- Write endpoints validate input with **Zod**.
- SQL uses **parameterised queries** (`$1`, `$2`, ...) through `pg`, not string concatenation.
- CORS is enabled for all origins (`app.use(cors())`).

## Deployment

Not deployed anywhere. It runs locally against a PostgreSQL database you create (see [Quick start](#quick-start)). The backend has `build` (`tsc`) and `start` scripts for a production run, and the frontend builds with `npm run build`. For a real deployment I would run PostgreSQL as a managed service, set the environment variables in the host, serve the API behind HTTPS and restrict CORS to the frontend origin.

## Configuration

| Variable | Where | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | `backend/.env` | PostgreSQL connection string, for example `postgres://user:password@localhost:5432/asset_maintenance` |
| `PORT` | `backend/.env` | API port (the example uses 4001) |

## Extending the project

- **New scoring factor:** add a term in `services/priorityEngine.ts` and pass the data in from the worklist route.
- **New endpoint:** add a router in `backend/src/routes/` and mount it in `server.ts`.
- **New table:** add it to `db/migrate.ts`.

## Future improvements

What I'd build next, roughly in priority order:

1. Unit tests for the priority engine.
2. Authentication and roles for technicians and managers.
3. Spare-parts consumption tied to service records, with low-stock alerts.
4. Technician workload view (open requests per person).
5. Preventive scheduling based on usage hours, not just calendar dates.

## Further documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md): modules, data flow and the reasoning behind the main pieces
- [`CONTRIBUTING.md`](CONTRIBUTING.md): workflow, conventions and the pull request checklist
- [`CHANGELOG.md`](CHANGELOG.md)

---

Built by Anusha V · https://www.linkedin.com/in/anushav20
