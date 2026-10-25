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

Codex inspected `main`, the repository instructions, package scripts and fetched the Git refs for PRs #76–#79. It initially reported PR #76 and #77 merged, PR #78 and #79 unmerged, no existing Haroune Sprint 2 branch, and no separate Amal/David implementation branch visible through remote refs. GitHub REST/GraphQL metadata calls returned 403. **Correction recorded October 25, 2026:** PR #76 was not merged; its current head is not an ancestor of `main`.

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

## Entry AI-002

**Task ID/Title:** #40 — merged-foundation verification and integration follow-up
**Date:** October 25, 2026
**Purpose of AI Use:** Clean setup verification, shared-interface review, application implementation review, documentation correction, focused follow-up implementation and publishing preparation
**AI Tool:** OpenAI Codex
**Related Issue/PR/File:** #38, #40, #42, PR #76, PR #81, PR #83; setup/test scripts; foundation handoff and verification evidence
**Responsible Person:** Haroune Youcef

### Complete prompt

```text
Complete my remaining Sprint 2 responsibilities as Haroune in https://github.com/madmalli05/SOEN341-Randoms, issue #40.

Inspect current main, merged PR #81, issues #38/#40/#42, the foundation handoff, database repositories, migrations, seed and test setup. My PostgreSQL foundation and jobs API are already merged; build on them.

Remaining work:
1. Verify the documented setup from a clean checkout: supported Node version, environment configuration, PostgreSQL startup, Prisma generation, migration, synthetic seed, tests and builds. Verify the separate test database and its destructive-reset guard.
2. Check the shared repository interfaces needed by Ahmad, Soudabeh and Maliheh. Fix genuine foundation gaps in a focused follow-up PR. Keep schema/migration changes coordinated and preserve existing data.
3. Verify registration cannot assign recruiter privileges; recruiter role/company must come from controlled seed data and authenticated server context.
4. Verify active-job listing/detail, combined keyword/location/category filters, pagination and invalid/closed-job handling. Document the actual { jobs, pagination } response.
5. Help integrate feature-owned routers through shared server wiring without taking over teammates’ feature implementations.
6. Review Soudabeh’s application PR when available, concentrating on ownership, duplicate prevention, immutable resume references, persistence and authorized status history. Record an actual review only after inspecting and checking the implementation.
7. Replace PR #81’s empty description template with an accurate summary, related issue, setup instructions and real validation evidence. Do not claim a peer approval that did not happen.
8. Correct the foundation handoff’s inaccurate statement that PR #76 was merged; check its current state first. Update #40’s stale Todo wording to reflect merged work and any remaining acceptance requirements.

Update my genuine AI log/PDF and contribution evidence; use only human hours I supply. Request Ahmad’s review for follow-up changes. Do not mark #40 Done merely because #81 merged. Return the remaining blockers, exact setup instructions, validation results and links.
```

### Relevant AI response

Codex fetched current `main` and PR refs, confirmed PR #81 merged, and found that PR #76's current head is not in `main`. It inspected the merged application/recruiter repositories, routes and tests, then ran the documented workflow from a fresh clone with new Docker volumes. Prisma generation/migration/seed, all 89 tests, both builds and live API checks passed.

The follow-up fixes the supported Node declaration, ignored generated Prisma output, the example resume-storage path, complete migration application for test resets, explicit same-database protection, root deploy/reset commands and stale integration documentation. It records an evidence-based review of merged PR #83 without claiming GitHub approval.

### AI-suggested content

- Pin the supported Node/npm range to Prisma 7.10.1 requirements.
- Apply every committed Prisma migration when preparing the isolated test database.
- Add a second guard that refuses identical development and test URLs.
- Document deliberate development resets separately from normal non-destructive deploys.
- Correct PR merge state and record current shared-router integration.
- Add exact `{ jobs, pagination }` response and clean-checkout evidence.

### Validation

- Fresh clone of `origin/main` at `3003bfd`.
- Node.js 24.19.0, npm 11.9.0 and healthy PostgreSQL 17 development/test containers.
- Prisma Client 7.10.1 generation, initial migration and synthetic seed passed.
- Unsafe development URL supplied as `TEST_DATABASE_URL` was rejected before reset; seeded development rows remained.
- Server: 8 suites / 54 tests passed; client: 6 suites / 35 tests passed.
- Server TypeScript and client TypeScript/Vite builds passed.
- Live checks passed for jobs response/filter/pagination/detail errors, public role escalation rejection, seeded recruiter role/company and authenticated session context.
- A synthetic upload verified that the corrected example path writes resume bytes under `server/data/resume-files` without a duplicated `server/server` segment.
- PR #83 application ownership, duplicate handling, immutable resume references, persistence and authorized status history were inspected and exercised by the passing suites.

### Decision

Pending Haroune's review. No human hours, peer approval, GitHub review submission, issue closure or Project Done status is claimed.

### Reflection

The clean clone found setup details that normal regression tests did not: the documented Node range was too vague, generated Prisma output was not ignored, the example data path was resolved twice, and the test reset applied one hard-coded migration instead of the migration history. Reviewing the merged feature at the repository and route boundaries confirmed that the team integrated through shared wiring rather than duplicating the foundation.
