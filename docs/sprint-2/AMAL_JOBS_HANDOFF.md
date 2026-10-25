# Amal — jobs UI, issue #41

Exports `JobsPage` from `client/src/features/jobs/JobsPage.tsx`. The existing Vite feature loader discovers the named export; App.tsx/navigation are unchanged. Uses the existing green card/grid conventions and feature-scoped responsive CSS. No duplicate job page exists in the inspected main tree.

## API and integration

Read PR #76 at Git ref `ea20dc011d73adaceadb594516c90a150152cb7a`, including its sprint plan, acceptance matrix and proposed API contract. Compared against the current jobs router/repository and Haroune's foundation handoff. Uses `GET /api/jobs?keyword=&location=&category=&page=&limit=20` and `{jobs,pagination}`, then `GET /api/jobs/:id` for current details. Filters combine on the server; category is free text because no category-enumeration endpoint is specified. Search and clear reset pagination. Aborted/outdated responses cannot replace current results. Descriptions are rendered as text.

The contract defines the applications HTTP API, but no client handoff interface. Small additive compatibility bridge, owned entirely by jobs:

- Preferred: render `<JobsPage onApply={(jobId) => openApplicationFlow(jobId)} />`.
- Existing no-prop loader: applications integration listens on `window` for `careerconnect:apply-job`; read `(event as CustomEvent<{jobId: string}>).detail.jobId`, open the application flow and call `event.preventDefault()` to acknowledge it. Remove the listener on cleanup.
- No applications page is in the inspected main or Soudabeh branch ref. Without an accepting listener, Apply explicitly reports that the flow is unavailable and no application was submitted. Jobs does not submit applications or choose a resume. Full submission remains unverified/pending #42 integration.

## Executed validation (October 24, 2026)

- `npm ci --ignore-scripts --cache /tmp/careerconnect-npm-cache`: passed, 655 packages. Initial default-cache attempt failed because `/home/agent/.npm` was not writable; verification was not disabled.
- `npm run test --workspace client`: 4 suites, 18 tests passed; includes 7 new jobs tests using synthetic HTTP fixtures.
- `npm run build --workspace client`: TypeScript and Vite production build passed; generated JobsPage chunk confirms feature discovery.
- New tests cover combined/encoded filters and clear, authoritative details and callback, list error/retry/empty, missing details/retry, pagination/reset, stale detail suppression, event handoff and unavailable-flow messaging.

These are component/integration checks with mocked fetch, not live database acceptance evidence. Acceptance issues #56/#57 and review/merge/acceptance are not claimed complete.

## Tracking/access limitations

Git reads succeed. REST and GraphQL API calls return Forbidden, preventing live inspection of issue #41/tracker #38, milestone/Project updates, PR creation and review requests. The supplied shared-chat URL was unreachable. Checked-in sprint planning/audit records supplied ownership context, but are not a substitute for live issue state.

Keep #41 open and In Progress until review, merge and acceptance. When access permits: verify the existing milestone **Sprint 2 — Core Features & Deliverables** (due October 26, 2026), set it only if absent; find/add #41 at https://github.com/users/madmalli05/projects/1 and set status to actual progress. Request review from `MalihehSharafi`. Do not create another milestone.

No human work hours, attendance, or acceptance have been inferred. This session's automated work must not be reported as Amal's human hours.

Additional environment checks: Vite started and HTTP GETs for `/` and `/src/features/jobs/JobsPage.tsx` succeeded. `npm run db:generate` was initially blocked by absent `.env`; after creating an ignored local configuration with generated local-only database passwords, the next attempt reached Prisma but failed fetching its engine SHA-256 checksum from `binaries.prisma.sh` (403 Forbidden). Checksum verification was preserved. The chained migrate/seed/full test/build commands therefore did not run. No live database/application acceptance is claimed.

Separately, `npm run build --workspace server` passed. `npm run test --workspace server` failed in database preparation with ECONNREFUSED on port 5433 while the PostgreSQL image was still downloading; Jest did not execute. This is a setup failure, not a claimed application regression.

### Final database retry

Both PostgreSQL containers subsequently became healthy. An immediate retry prepared the test schema but Jest reported 5 failed suites / 0 tests because `.env` was loaded only in the preparation child process. Exporting the ignored local settings in the parent shell corrected this without changing repository code:

```bash
set -a
source .env
set +a
npm run test --workspace server
```

Final result: **5 server suites / 34 tests passed** (6.792 s), including existing jobs API integration tests. Client remains **4 suites / 18 tests passed** (1.978 s); focused jobs rerun: **1 suite / 7 tests passed** (1.225 s). Server build also passed. Prisma generation remains blocked by the checksum endpoint, but the existing PostgreSQL test preparation applies the checked-in migration through `pg` and does not require that engine. Production database migration/seed/start and real application submission remain unverified.
