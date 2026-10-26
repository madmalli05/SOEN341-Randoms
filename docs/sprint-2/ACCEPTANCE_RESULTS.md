# Sprint 2 acceptance results (#44)

**Related work:** #44 (CI, integrated acceptance tests and demo verification), #31, QA PR #86
**Tester:** David Ungureanu (QA)
**Execution date:** 2026-10-25
**Commit tested:** `0d4f71b0515e31f7f6ae5e5325be790c83c5700e` on `test/issue-44-qa-ci-acceptance`. Its application code (`server/src`, `server/prisma`, `client/src`) is identical to main `3003bfd` (merge of PR #84); the branch only adds tests and documentation.
**Environment:** Windows 11 25H2, Node.js 24.14.1, npm 11.11.0, Docker Desktop with `postgres:17-alpine` (development database on port 5432, isolated `careerconnect_test` database on port 5433), Chrome 153. Browser checks used the development database with the seeded demo accounts (`npm run db:seed`).

This report records what was run and what happened. No acceptance issue is closed by it; each issue stays open until its remaining steps are run and reviewed.

## Summary

| | Count |
|---|---|
| Active Sprint 2 specifications | 18 |
| Automated API acceptance cases passed | 18 / 18 |
| Browser checks passed | 7 of 10 |
| Browser checks BLOCKED | 3 (M5–M7, need PR #85) |
| Deferred specifications NOT RUN | 12 |
| Defects found | 2 (both fixed on this branch) |

## How the acceptance cases were run

**Automated (API).** `server/test/acceptance-sprint2.test.ts` has one test per active specification. Each test follows the specification's Given/When/Then through the real HTTP API against the isolated PostgreSQL test database. A "restart" is a new app instance over the same database and file storage. The `_test` database-name guard in `server/test/env.ts` is unchanged, so the suite refuses to run against any other database.

**Browser.** Manual checks M1–M10 below, run in Chrome against `npm run dev` (client on port 5173, API on port 3001) after following `docs/lab-2/RUN_AND_DEMO.md`.

## Results by specification

"PASS (API)" means the automated case passed and the specification's browser steps were not run separately in this pass.

| Spec | Case | Expected | Automated (API) | Browser | Result |
|---|---|---|---|---|---|
| #46 | AT-US01-1 Register a valid account | One account created; no plaintext password stored; login works after a restart | PASS | Not run | PASS (API) |
| #47 | AT-US01-2 Reject invalid and duplicate registration | Malformed input and a case-variant duplicate email are rejected; no account created | PASS | Not run | PASS (API) |
| #48 | AT-US02-1 Login, refresh and logout | Session kept across requests and a refresh; logout revokes it | PASS | M1 PASS | **PASS** |
| #49 | AT-US02-2 Reject bad credentials and unauthorized access | One generic login error; no protected data without a session | PASS | Not run | PASS (API) |
| #50 | AT-US03-1 Save and recover a profile | Saved profile returned after a restart | PASS | M10 PASS | **PASS** |
| #51 | AT-US03-2 Reject invalid profile, isolate users | Invalid changes rejected without data loss; each account sees only its own profile | PASS | Not run | PASS (API) |
| #52 | AT-US04-1 Upload, view, replace and remove a resume | Real bytes served; View PDF opens inline; replacement applied; kept after a restart; removal works | PASS | M2 PASS, M10 PASS | **PASS** (see E1) |
| #53 | AT-US04-2 Reject unsafe, oversize and cross-account resume operations | Bad uploads rejected; previous file kept after a failed replacement; account B blocked | PASS | Not run | PASS (API) |
| #54 | AT-US05-1 Recruiter manages an owned posting | Create, edit and close; a closed posting leaves search and rejects applications | PASS | M8 PASS | **PASS** |
| #55 | AT-US05-2 Reject unauthorized posting management | Other recruiters and candidates blocked; invalid postings rejected | PASS | Not run | PASS (API) |
| #56 | AT-US06-1 Combined filters and job details | Only matching active jobs returned; details page complete | PASS | M3 PASS | **PASS** |
| #57 | AT-US06-2 Empty results and unavailable job data | Empty-state message; 404 for missing or closed jobs; 400 for invalid queries; error shown when the API is down | PASS | M4 PASS, M9 PASS | **PASS** (see O3) |
| #60 | AT-US08-1 Submit an application with confirmation | Exactly one Applied application with the submitted resume version; confirmation shown | PASS | M5 BLOCKED | **BLOCKED** (UI needs PR #85) |
| #61 | AT-US08-2 Reject duplicate, closed-job and foreign-resume applications | Every invalid submission rejected; nothing extra stored | PASS | Not run (needs PR #85) | PASS (API) |
| #62 | AT-US09-1 Display all five statuses and history | Each status change recorded in order and kept after a restart; candidate sees status and history | PASS | M7 BLOCKED | **BLOCKED** (UI needs PR #85) |
| #63 | AT-US09-2 Protect application and status changes | Only the owning candidate and recruiter can read; only the recruiter can change; unknown statuses rejected | PASS | Not run | PASS (API) |
| #68 | AT-US12-1 Recruiter views applicants for an owned posting | Applicant listed with the submitted resume version; that exact version served | PASS | M6 BLOCKED | **BLOCKED** (UI needs PR #85) |
| #69 | AT-US12-2 Prevent cross-recruiter applicant access | No applicant data or resume bytes for another recruiter or the candidate | PASS | Not run | PASS (API) |

In every automated case the actual result matched the expected result.

## Browser checks

| Check | Spec | Steps | Actual | Result |
|---|---|---|---|---|
| M1 | #48 | Sign in as the seeded job seeker, refresh, sign out | As expected | PASS |
| M2 | #52 | Upload a PDF on the profile page; use View PDF, Download, Replace and Remove | Download, Replace and Remove worked. View PDF first downloaded the file instead of opening it; the cause was the browser setting (E1). After the setting was changed, View PDF opened the PDF in a new tab | PASS |
| M3 | #56 | Combine search filters, open a job's details | As expected | PASS |
| M4 | #57 | Use filters that match no job | "No jobs match your filters. Try another search or clear the filters." | PASS |
| M5 | #60 | Apply to a listing as the job seeker | "The application flow is not available yet. No application has been submitted." The Apply UI is in PR #85, which is not merged | BLOCKED |
| M6 | #68 | Recruiter opens the applicants for the posting | Not possible: no application can be submitted from the UI (M5) | BLOCKED |
| M7 | #62 | Recruiter changes the status; candidate sees status and history | Not possible for the same reason | BLOCKED |
| M8 | #54 | Recruiter closes a posting, then the job seeker searches | The closed job no longer appears in the list | PASS |
| M9 | #57 | Stop the API server, load the jobs page | Error shown: "Failed to fetch" (see O3) | PASS |
| M10 | #50, #52 | Restart the app, sign in again | Profile and resume still saved and viewable | PASS |

## Commands and results

Setup followed `docs/lab-2/RUN_AND_DEMO.md`: `docker compose up -d --wait postgres postgres-test`, `npm ci`, `npm run db:generate`, `npm run db:deploy --workspace server`, `npm run db:seed`, then `npm run dev`.

| Command | Result |
|---|---|
| `npm run build` | Passed (server TypeScript build, client type check, Vite production build) |
| `npm test` on `0d4f71b` | Passed: server 9/9 suites, 72/72 tests; client 6/6 suites, 35/35 tests. The server run reported `Prepared isolated PostgreSQL test database 'careerconnect_test'.` |
| `npm test -w server -- acceptance-sprint2` after adding the View PDF header check to the #52 case | Passed: 18/18 |
| GitHub Actions CI on `0d4f71b` (run #52) | Passed, with the PostgreSQL service container and the `careerconnect_test` database: [branch runs](https://github.com/madmalli05/SOEN341-Randoms/actions?query=branch%3Atest%2Fissue-44-qa-ci-acceptance) |

## Defects and findings

| ID | Type | Description | Status |
|---|---|---|---|
| D1 | Defect (test setup) | Jest did not load the repository `.env`, so on a correctly configured machine every server suite stopped at the `TEST_DATABASE_URL` guard (6/6 suites failed, 0 tests run). CI was not affected because it sets the variable. | Fixed in `02c43f4` (`server/test/env.ts`); the `_test` guard is unchanged. Retested: all suites pass |
| D2 | Defect (docs, #31) | The setup guides said "Node.js 20+", but Prisma 7 and Vite 7 need 20.19+ (20.x), 22.12+ (22.x) or 24+, and Node 23 is not supported. | Fixed in `b955e45` (README.md, server/README.md, docs/lab-2/RUN_AND_DEMO.md) |
| E1 | Environment, not a defect | View PDF downloads the file when Chrome is set to "Download PDFs" (`chrome://settings/content/pdfDocuments`). The server sends `Content-Disposition: inline` for View PDF, and the #52 automated case now checks that header. | Recorded. Use "Open PDFs in Chrome" for the demo |
| O1 | Finding (dependencies) | `npm audit` on 2026-10-25 reports 8 advisories (3 critical, 5 high). Production dependencies: body-parser, multer and zod (high). Development only: handlebars and shell-quote (critical, shell-quote through concurrently), source-map-js and vite (high). All report a fix through `npm audit fix`. | Not fixed here, to keep the tested commit stable before the deadline. To be raised as an issue |
| O2 | Finding (CI) | GitHub Actions warns that `actions/checkout@v4` and `actions/setup-node@v4` run on the deprecated Node 20 runtime. | Optional upgrade to v5 |
| O3 | Observation (UX) | When the API is down, the jobs page shows the browser's raw "Failed to fetch" text. The error state works, but the wording could be friendlier. | Suggestion only |

## Blockers

- **PR #85 (Apply UI) is not merged.** M5, M6 and M7, and the browser steps of #60, #61, #62 and #68, cannot run until it is. Their API behaviour passes. After #85 merges, these checks are rerun on the final main commit and this report is updated with that SHA.

## Deferred specifications (NOT RUN)

#58, #59, #64, #65, #66, #67, #70, #71, #72, #73, #74 and #75 are deferred future-sprint specifications. They were not run, stay open with the NOT RUN label, and have no milestone.
