# Haroune Sprint 2 foundation handoff

## Shared integration surface

Ahmad (#39 / merged PR #77): `createUserStore` now persists profile and resume metadata in PostgreSQL while retaining filesystem bytes and the existing route response shape. Resume replacement keeps the resume ID and creates an immutable version. Removal archives the library entry; referenced versions remain protected by foreign keys.

Amal (#41): consume `GET /api/jobs` as `{ jobs, pagination }`. Supported query fields are `keyword`, `location`, `category`, `page`, and `limit`; filters combine case-insensitively. `GET /api/jobs/:id` returns active details or 404 for invalid, absent, or closed IDs.

Soudabeh (#42): use `ApplicationRepository` for submission/listing. The schema has `@@unique([candidateId, jobId])`, a required immutable `resumeVersionId`, the five agreed statuses, and append-only `ApplicationStatusEvent` rows. Add feature-owned application routers without editing the Prisma schema independently.

Maliheh (#43 / unmerged PR #78): replace PR #78's in-memory `AuthStore`, `createRecruiterStore`, and `createApplicationStore` with the shared database-backed `AuthStore`, `JobRepository`, and `ApplicationRepository`. PR #78 currently allows public recruiter self-registration, which conflicts with the agreed role boundary; retain its UI and recruiter-owned route behavior, but remove the public role/company assignment. Company/role must come from the seeded authenticated user.

Tudor (#45 / unmerged PR #79): navigation can branch on `user.role`, now returned by register/login/session restoration. Preserve the public jobs routes before the auth middleware.

David (#44): CI now declares PostgreSQL 17, separate test credentials, Prisma generation, and `TEST_DATABASE_URL`. The test reset guard requires a database name ending `_test`. Keep acceptance results tied to the tested commit; browser/manual checks remain separate.

## Merge state inspected on October 22, 2026

- PR #76 planning contract: merged into `main`.
- PR #77 profile/resume: merged into `main` at `6d85c9a`.
- PR #78 recruiter workflow: unmerged; its head is `dda461b`.
- PR #79 navigation/integration: unmerged; its head is `418201c`.
- `soudabeh/sprint2` currently points to `main`; no separate Amal or David implementation branch was visible through Git refs.

GitHub REST/GraphQL API calls returned 403 in the cloud environment, so issue comments, Project fields, milestone state, review requests and PR metadata could not be verified or changed from this session.
