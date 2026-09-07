# Engineering Asset and Maintenance Tracker

A full-stack equipment maintenance tracking system that records assets,
maintenance history, service schedules, breakdowns, and technician
assignments, with a priority-ranked worklist so maintenance teams know what
to act on first instead of scanning spreadsheets.

Tech Stack: React, TypeScript, Node.js, Express, PostgreSQL

## Features
- Normalized schema for assets, service records, spare parts, users, and maintenance requests
- Search and filtering on assets by category, status, or free-text name/tag search
- Maintenance-priority engine that scores each asset using breakdown
  frequency over the last 90 days, how overdue a scheduled service is, and
  current operational status, producing a single ranked worklist
- A live breakdown automatically flips an asset's status, and completing the
  associated maintenance request flips it back to operational -- status
  tracking stays consistent without manual double-entry
- Structured error handling and input validation on write endpoints

## How It Works
1. `services/priorityEngine.ts` is the core logic, kept independent of the
   Express routes: it scores an asset based on three factors (breakdown
   state, breakdown count in the recent window, and overdue scheduled
   service), each contributing points toward a single score that maps to a
   critical/high/medium/low priority tier
2. `/api/maintenance/priority-worklist` gathers the breakdown count and next
   scheduled due date per asset, feeds them through the scoring engine, and
   returns a fully ranked list -- this is the dashboard's main view
3. Posting a breakdown-type maintenance request automatically sets the
   asset's status to "breakdown"; marking that request completed sets it
   back to "operational", so status always reflects the latest real event
   rather than needing a separate manual update

## Getting Started

### Database
Create a PostgreSQL database and set `DATABASE_URL` in a `.env` file (see `.env.example`).

### Backend
```
cd backend
npm install
npm run migrate
npm run dev
```
Server runs on http://localhost:4001

### Frontend
```
cd frontend
npm install
npm run dev
```
App runs on http://localhost:5173

## API
| Method | Endpoint                                | Description                                         |
|--------|--------------------------------------------|----------------------------------------------------------|
| GET    | /api/assets?search=&category=&status=      | Search and filter assets                                    |
| PATCH  | /api/assets/:id/status                     | Update an asset's status directly                              |
| POST   | /api/maintenance                           | Log a new maintenance request (scheduled or breakdown)           |
| PATCH  | /api/maintenance/:id/status                | Update a request's status, syncing the asset's status on completion |
| GET    | /api/maintenance/priority-worklist         | Ranked maintenance worklist across all active assets                 |
| GET    | /api/maintenance/asset/:assetId/history    | Full service history for one asset                                     |

## Roadmap
- Spare parts consumption tracking tied to service records, with low-stock alerts
- Technician workload view (open requests assigned per person)
- Preventive maintenance scheduling based on usage hours, not just calendar dates

---
Built by Anusha V
