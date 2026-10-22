# Sprint 2 AI Usage Log

**Team member:** Haroune Youcef
**Sprint:** 2
**Project:** CareerConnect

## Entry AI-001

**Task ID/Title:** #40 — PostgreSQL foundation, roles and job API
**Date:** October 22, 2026
**Purpose of AI Use:** Repository inspection, architecture, implementation, database migration, integration tests, documentation and PR preparation
**AI Tool:** OpenAI Codex
**Related Issue/PR/File:** #40; `server/prisma/schema.prisma`; `server/src/`; `server/test/`; `.github/workflows/ci.yml`
**Responsible Person:** Haroune Youcef

### Complete prompt

Haroune identified himself with: `im haroune`.

The attached prompt asked Codex to complete CareerConnect Sprint 2 issue #40, “Sprint 2 — Haroune: PostgreSQL foundation, roles and job API,” and carry it through a tested, reviewable PR. It required:

1. Inspect repository instructions, local state, issue #40, tracker #38, planning PR #76, and PRs #77–#79; check #41/#42 dependencies and avoid duplicate work.
2. Implement a PostgreSQL/Prisma foundation with User, Profile, Resume, ResumeVersion, Job, Application and ApplicationStatusEvent models, ownership relations, indexes, uniqueness and referential integrity. Resume IDs must remain stable across versions; applications must retain submitted resume versions; duplicate candidate/job applications must be prevented; statuses must be exactly Applied, Under Review, Interview, Offered and Rejected; existing salted scrypt hashes and filesystem resume bytes must be preserved.
3. Preserve cookie-session authentication, expose authenticated user ID/role, force public registration to job seeker, provide controlled recruiter seed data, enforce ownership server-side, and document any conflict with PR #78. Existing data must be imported safely or a fresh synthetic setup documented without deletion.
4. Implement `GET /api/jobs` with combined keyword/location/category filters, stable validated pagination, and `GET /api/jobs/:id` for active details. Recruiter CRUD remains Maliheh's scope and application workflows remain Soudabeh's scope.
5. Add reproducible PostgreSQL setup, placeholder-only `.env.example`, Prisma commands, synthetic seed data, normal/test/reset instructions, and an isolated test database.
6. Test auth/session behavior, role escalation rejection, account isolation, persistence, job filters/pagination/details, database constraints and immutable submitted-resume references. Run install, generation, migrations, seed, tests and builds against real PostgreSQL where available; report blocked checks accurately.
7. Create/use a feature branch, push and open/update a PR linked to #40, request Ahmad's review, and do not self-approve or merge.
8. Truthfully update issue/project/milestone records and create this AI log plus PDF without inventing hours, meetings, approvals, validation or teammate work. If GitHub edits are unavailable, provide exact manual publishing instructions and finish with branch/PR, files, integration notes, commands, results, tracking state and blockers.

### Relevant AI response

Codex inspected `main`, the repository instructions, package scripts and fetched the Git refs for PRs #76–#79. It found PR #76 and #77 merged, PR #78 and #79 unmerged, no existing Haroune Sprint 2 branch, and no separate Amal/David implementation branch visible through remote refs. GitHub REST/GraphQL metadata calls returned 403.

Codex created `feature/issue-40-postgres-foundation`, added the Prisma schema and SQL migration, PostgreSQL repositories, database-backed hashed sessions, profile/resume metadata persistence with filesystem bytes, public jobs endpoints, Docker Compose, separate test database safeguards, controlled seed data, a dry-run-first legacy import, CI PostgreSQL setup, integration tests, setup/handoff documentation and this log. It documented that PR #78's public recruiter signup conflicts with the agreed role boundary.

Prisma's verified engine download from `binaries.prisma.sh` was blocked by the cloud allowlist. Codex saved that exact domain to the environment draft and did not disable checksum verification. The running instance therefore applied the committed migration SQL directly to disposable PostgreSQL for validation; Prisma seed execution succeeded.

### AI-suggested content

- Database schema and migration constraints for all Sprint 2 shared entities.
- PostgreSQL-backed authentication, profile/resume, jobs and application repository interfaces.
- Public jobs response `{ jobs, pagination }` and stable ordering.
- Docker/test database workflow, non-destructive legacy import, CI service and teammate handoff.
- Integration tests for role escalation, persistence, filters, pagination, duplicate applications and immutable resume references.

### Validation

- PostgreSQL 17 ran in Docker with separate development and `_test` databases.
- The migration SQL applied successfully to both databases.
- Prisma's configured seed command completed against the development database.
- Server Jest: 5 suites and 34 tests passed against real PostgreSQL.
- Server TypeScript build passed.
- A live Vite-proxied smoke test passed database health, combined filters, recruiter-role escalation rejection, registration, database session restoration, profile access and logout.
- Full root validation passed: 34 server tests and 5 client tests, plus the server TypeScript and client TypeScript/Vite production builds.
- Prisma generation remained blocked by verified-engine egress rather than bypassed.

### Decision

Pending Haroune's review. No human acceptance, peer approval or independent validation is claimed.

### Reflection

The database boundary affects every Sprint 2 feature, so checking live branches first exposed a concrete conflict: PR #78 allowed recruiter self-registration and created parallel in-memory stores. Publishing shared repository interfaces and an explicit handoff reduces that integration risk. The test-database name guard is necessary because schema resets are destructive. The engine-download block also reinforced that checksum verification should be preserved and reported instead of bypassed.
