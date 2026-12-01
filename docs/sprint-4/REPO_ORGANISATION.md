# Repository organization map

This is a map of the repository at `integration/sprint4` (base commit `52f2e528`). It describes the current layout; **no files are moved in this sprint**.

## Current layout

| Area | Location | Purpose |
|---|---|---|
| Backend production code | `server/src/` | Express application, routes, authentication, services, repositories, database access, AI adapters and server configuration. |
| Frontend production code | `client/src/` | React application, feature pages/components, client API wrappers, navigation, styles and UI state. |
| Backend tests | `server/test/` | Jest tests for server routes, persistence, workflows, AI validation, and test support/fixtures. |
| Frontend tests | `client/src/**/*.test.tsx` and `*.test.ts` | Jest/Testing Library tests next to the UI or feature code they cover. |
| Documentation | `docs/` | Setup guides, feature/API notes, decisions, process records, sprint plans, demos, static-analysis evidence and contribution records. |
| Meeting minutes | `docs/meetings/` | Sprint 1 minutes, Sprint 2 coordination/minutes/status records, templates, and the labelled Sprint 3 simulation PDF. |
| AI usage logs | `AI_Log/` | Per-member AI log directories, templates, reports and PDF exports. |
| Configuration | Root `.env.example`, `eslint.config.js`, `docker-compose.yml`, root/workspace `package.json` files, and server/client build and test configuration. | Environment variable examples, local PostgreSQL services, linting, dependencies and project tooling. Do not commit `.env` or credentials. |
| CI workflows | `.github/workflows/` | GitHub Actions, including the CI workflow that installs dependencies, runs tests/build, and runs lint. |
| Scripts and commands | Root and workspace `package.json` scripts; helper utilities under their owning workspace, including `server/test/fixtures/`. | Install, generate/deploy/seed database, test, build, lint, and local development commands. There is no root `scripts/` directory in the inspected tree. |

## Suggested improvements

- Add a short root-level architecture guide linking to the client, server, test, setup, AI-feature and CI documentation.
- Keep tests close to their owning feature where that matches the existing client convention; keep server integration tests grouped by API/workflow and use clear filenames.
- Add a small index in `docs/sprint-4/` linking the sprint plan, demo script, repository map, minutes-status note and static-analysis report.
- Keep generated artifacts (for example AI-log PDFs and analysis output) next to the source report they document, with the source commit and generation/check command recorded.
- When the team has time for a separate reviewed PR, consider grouping documentation by audience (setup, architecture, feature behavior, meeting/AI evidence) and adding cross-links. File moves require a separate PR and are intentionally not part of this change.

This map is descriptive; it does not claim that every expected artifact or review is present.
