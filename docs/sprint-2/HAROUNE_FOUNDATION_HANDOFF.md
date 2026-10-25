# Haroune Sprint 2 foundation handoff

## Shared integration surface

Ahmad (#39 / merged PR #77): `createUserStore` now persists profile and resume metadata in PostgreSQL while retaining filesystem bytes and the existing route response shape. Resume replacement keeps the resume ID and creates an immutable version. Removal archives the library entry; referenced versions remain protected by foreign keys.

Amal (#41): consume `GET /api/jobs` as `{ jobs, pagination }`. Supported query fields are `keyword`, `location`, `category`, `page`, and `limit`; filters combine case-insensitively. `GET /api/jobs/:id` returns active details or 404 for invalid, absent, or closed IDs.

Soudabeh (#42 / merged PR #83): application submission and status routers now use `ApplicationRepository` and `ApplicationTracking`. The schema has `@@unique([candidateId, jobId])`, a required immutable `resumeVersionId`, the five agreed statuses, and append-only `ApplicationStatusEvent` rows.

Maliheh (#43 / merged PR #78): recruiter routes now use the shared database-backed `AuthStore`, `JobRepository`, and `ApplicationTracking`. Public recruiter self-registration was removed; company and role come from controlled seed assignment and the authenticated server session.

Tudor (#45 / merged PR #79): navigation branches on `user.role`, returned by register/login/session restoration. Public jobs routes remain before the auth middleware.

David (#44): CI now declares PostgreSQL 17, separate test credentials, Prisma generation, and `TEST_DATABASE_URL`. The test reset guard requires a database name ending `_test`. Keep acceptance results tied to the tested commit; browser/manual checks remain separate.

## Merge state inspected on October 25, 2026

- PR #76 planning contract: not merged. Its current head is `16c1cae`, and that commit is not an ancestor of `main`; do not describe PR #76 as merged.
- PR #77 profile/resume: merged into `main` at `6d85c9a`.
- PR #79 navigation/integration: merged at `88c4189`.
- PR #81 foundation/jobs API: merged at `9d5edd9`.
- PR #82 jobs UI: merged at `9b13db6`.
- PR #83 applications/status: merged at `a83e607`.
- PR #78 recruiter workflow: merged at `ff5ecef` after integration with shared persistence.
- PR #84 profile/restart acceptance follow-up: merged at current `main` `3003bfd`.

GitHub REST/GraphQL API calls still return 403 in the cloud environment. Merge commits and pull refs were inspected through Git, but issue #38/#40/#42 text, Project fields, review requests and PR descriptions cannot be changed from this session.
