# Contributing

## Workflow

1. Create a branch from `main`: `feat/technician-workload`, `fix/...`, `docs/...`.
2. Make your change and run the app locally (`npm run dev` in `backend/` and `frontend/`).
3. Run the migration, log a breakdown and check the worklist and asset status.
4. Open a pull request using the checklist below.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/): `feat: ...`, `fix: ...`, `docs: ...`.

## Where does my code go?

| You're adding… | Put it in |
| --- | --- |
| Scoring logic | `backend/src/services/` |
| Endpoints | `backend/src/routes/` |
| Schema | `backend/src/db/migrate.ts` |
| UI | `frontend/src/` |

## Pull request checklist

- [ ] The app starts and the affected flow works end to end
- [ ] New logic is covered by a test where the project has a test setup, or the PR explains how it was checked
- [ ] No secrets, credentials or real personal data are committed
- [ ] README and `docs/ARCHITECTURE.md` updated if behaviour or structure changed
