# Replacement description for merged PR #81

GitHub API writes returned 403 on October 25, 2026. The text below is ready for a repository maintainer to paste into PR #81; it records no peer approval.

## Related issue

Foundation implementation for #40. PR #81 is merged; issue #40 should remain open until remaining review and acceptance records are complete.

## Summary

Adds CareerConnect's PostgreSQL/Prisma foundation and public jobs API:

- shared User, Session, Profile, Resume, ResumeVersion, Job, Application and ApplicationStatusEvent schema/migration
- PostgreSQL-backed salted-scrypt authentication, sessions, profile/resume metadata, job and application repositories
- filesystem resume bytes with immutable submitted-version references
- public registration restricted to `job_seeker`; controlled seed assignment supplies recruiter role/company
- active job listing/detail with combined keyword/location/category filters and stable validated pagination
- Docker Compose development/test databases, synthetic seed, guarded test resets, CI PostgreSQL and non-destructive legacy import

Recruiter CRUD and application workflows remain feature-owned; merged PRs #78 and #83 integrate them through the shared repositories and server wiring.

## Setup

Requires Node.js `^20.19`, `^22.12`, or `>=24.0`, npm 10+, Docker Compose and PostgreSQL 17.

```sh
cp .env.example .env
# Replace matching local placeholder passwords.
docker compose up -d postgres postgres-test
npm ci
npm run db:generate
npm run db:deploy
npm run db:seed
npm test
npm run build
npm run dev
```

`TEST_DATABASE_URL` must name a separate database ending `_test` and must differ from `DATABASE_URL`.

## Actual validation

Clean checkout of `main` at `3003bfd` on October 25, 2026:

- Node.js 24.19.0; npm 11.9.0; PostgreSQL 17
- Prisma Client 7.10.1 generation, migration and synthetic seed passed
- server: 8 suites / 54 tests passed
- client: 6 suites / 35 tests passed
- server TypeScript and client TypeScript/Vite builds passed
- live jobs/auth/session/storage smoke checks passed
- reset guards rejected a non-`_test` database and identical development/test URLs before reset

This evidence does not claim peer approval, independent browser acceptance, issue closure or Project Done status. AI assistance is recorded in Haroune's Sprint 2 AI log and matching PDF; no human hours or approvals were invented.
