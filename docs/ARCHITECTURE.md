# Architecture

This document explains how Engineering Asset and Maintenance Tracker is put together. The [README](../README.md) gives the overview.

## 1. Goals

- Rank maintenance work by urgency.
- Keep asset status consistent without manual double entry.
- Keep scoring logic independent of the web layer.

## 2. Modules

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

## 3. Flow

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

## 4. Design notes

- The recent-breakdown window (90 days) and the overdue measure are inputs to a transparent point system rather than a learned model.
- Status changes are applied in the same route that updates the request, so they cannot drift apart.

## 5. Known limitations

- No authentication.
- No tests or seed data in the repository.
- Scoring weights are hand-chosen.
