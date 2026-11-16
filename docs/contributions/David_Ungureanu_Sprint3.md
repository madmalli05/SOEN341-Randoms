# David Ungureanu · Sprint 3 contribution record

**Role:** CI, regression testing and acceptance evidence
**GitHub:** `DaveUngu`
**Task:** #95 (CI and regression)
**Pull requests:** #103 (merged as `37b1cf4`); final regression and AI log on branch `test/issue-95-sprint3-final-regression`

All references below can be checked in the repository.

## Time spent

Not estimated. The November 16 work ran in one session from 13:29 to 18:02, with breaks (times from my AI log).

## Work completed

| Date | Contribution | Evidence | Validation / status |
|---|---|---|---|
| 2026-11-12 | PR #103 for #95: CI runs real migrations, the seed and a schema-drift check; Sprint 3 acceptance suite; Sprint 3 acceptance matrix mapping each story to its tests | Commits `22feefa`, `f329830`, `bcd44dc`, `75f8fc9`; merged `37b1cf4`; [`acceptance-sprint3.test.ts`](../../server/test/acceptance-sprint3.test.ts); [`ACCEPTANCE_MATRIX.md`](../sprint-3/ACCEPTANCE_MATRIX.md) | Merged. Git records these commits under the author "ahmad malli" |
| 2026-11-16 | Pulled main and ran the full suite and build on merged main `e971c6b`: clean install, Prisma generate, test database with 3 migrations | [`nov16-main-tests-and-build.txt`](../sprint-3/evidence/nov16-main-tests-and-build.txt) | Server 16/16 suites, 170/170 tests; client 11/11 suites, 76/76 tests; server and client builds passed. Windows, Node v24.14.1, npm 11.11.0, PostgreSQL 17 (Docker Compose) |
| 2026-11-16 | Confirmed the US-13 AI resume feedback suites run on merged main | `resume-feedback.test.ts`, `ResumeFeedback.test.tsx` in the same run | Both passed. Live-AI steps not run (no test key) |
| 2026-11-16 | Manual browser regression pass of Sprint 1–2 stories on `e971c6b`, seeded database (register, login/logout, profile, resume upload, job browsing, apply, recruiter postings, applicant list, status history) | Results in my AI log, AI-S3-007 | 9/9 rows passed as checked. No screenshots or issue run-record comments |
| 2026-11-16 | Sprint 3 AI log, Markdown and PDF (AI-S3-001 to AI-S3-009) | [`AI_Log/David_Ungureanu/`](../../AI_Log/David_Ungureanu/) | On branch `test/issue-95-sprint3-final-regression` |

## Reviews

None recorded in this file.

## Issues opened

None in Sprint 3.

## Limitations and open items

- The Sprint 3–specific parts of browser rows 4 and 6–9 were not re-checked separately: the feedback panel without an AI key, the recruiter's new-application notification, closing a posting, applicant counts and filters, and the seeker's interview notification.
- The acceptance matrix was not updated; it still shows the November 13 snapshot at `37b1cf4`, with US-13 (#70, #71) as NOT RUN.
- Known items from the November 16 run, not fixed: `act(...)` warnings in `Navigation.test.tsx` (unread-notification refresh) and 27 `npm audit` advisories in dependencies (19 moderate, 5 high, 3 critical).
- AI assistance (Claude) was used to plan this work, interpret the test run, and draft this record and my AI log. See my AI log for the prompts, validation and decisions.
