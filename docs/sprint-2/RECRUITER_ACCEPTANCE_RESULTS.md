# Recruiter acceptance results

**Related work:** #43 / PR #78
**Execution date:** 2026-10-25
**Implementation commit tested:** `0eec0b255bf7565f84680d64e45792ef7e7047a`
**Environment:** Node.js 24.21.0, npm 11.19.0, PostgreSQL 17, isolated `careerconnect_test` database. The development database was used only for the documented browser smoke test.

This is execution evidence for the delivered recruiter scope, not independent QA approval. All four acceptance issues remain open for teammate review.

| Issue | Result | Evidence |
|---|---|---|
| #54 — Recruiter manages an owned posting | **Passed by automated integration tests; limited browser smoke passed.** The recruiter integration tests create and edit an owned posting, close it, confirm closed postings disappear from public active jobs and reject new applications, and restore posting/application data after app restart. In the browser smoke test, the seeded recruiter created an active posting and it appeared in `GET /api/jobs`. | [`recruiter.test.ts`](../../server/test/recruiter.test.ts), [`jobs.test.ts`](../../server/test/jobs.test.ts), [`JobRepository`](../../server/src/repositories/jobs.ts) |
| #55 — Reject unauthorized posting management | **Passed by automated integration tests.** Invalid fields are rejected; another recruiter cannot update or list applicants for the owner's posting; unauthenticated and job-seeker accounts cannot use recruiter routes. | [`recruiter.test.ts`](../../server/test/recruiter.test.ts), [`auth.test.ts`](../../server/test/auth.test.ts) |
| #68 — Recruiter views applicants for own posting | **Passed by automated integration tests.** The owner receives candidate summary and submitted resume reference; replacing or removing the candidate's current resume does not change the submitted version, and the owning recruiter can retrieve that exact archived version. Application status and history survive app restart. | [`recruiter.test.ts`](../../server/test/recruiter.test.ts), [`applicationTracking.ts`](../../server/src/repositories/applicationTracking.ts) |
| #69 — Prevent cross-recruiter applicant access | **Passed by automated integration tests.** A different recruiter receives not-found responses for applicant details and submitted resume content; the owning recruiter retains access to the exact version tied to the owned posting. | [`recruiter.test.ts`](../../server/test/recruiter.test.ts), [`applications.ts`](../../server/src/routes/applications.ts) |

## Commands and results

The test runner requires `TEST_DATABASE_URL` to point to a database whose name ends in `_test`. The value is loaded from the local `.env` file and is intentionally not recorded here.

```powershell
$entry = Get-Content .env | Where-Object { $_ -match '^TEST_DATABASE_URL=' } | Select-Object -First 1
if (-not $entry) { throw 'TEST_DATABASE_URL is not configured in .env' }
$env:TEST_DATABASE_URL = ($entry -split '=', 2)[1].Trim().Trim('"').Trim("'")
$databaseName = ([Uri]$env:TEST_DATABASE_URL).AbsolutePath.TrimStart('/')
if (-not $databaseName.EndsWith('_test')) { throw 'TEST_DATABASE_URL does not name a _test database' }
npm test
```

**Result:** passed — server 7/7 suites and 53/53 tests; client 6/6 suites and 35/35 tests. The server test setup reported `Prepared isolated PostgreSQL test database 'careerconnect_test'.`

```text
npm run build
```

**Result:** passed — server TypeScript build, client TypeScript check, and Vite production build.

```text
git diff --check
```

**Result:** passed.

## Scope and remaining review

The browser smoke test covered recruiter login, posting creation, and visibility through the shared public jobs API. It did not constitute a full independent browser acceptance pass for every control. The UI remains a focused starter dashboard: applicant search/sort/pagination, bulk status actions, analytics/notifications, and broader visual polish are deferred beyond the acceptance criteria exercised here.

No acceptance issue is being closed by this report. Independent QA, teammate review of PR #78, and acceptance remain pending; issue #43 must stay open until those are complete. Human hours were not supplied and are not estimated.
