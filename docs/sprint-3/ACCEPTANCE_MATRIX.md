# Sprint 3 acceptance matrix (#95)

Owner: David (#95). Each Sprint 3 story is mapped to at least one executable acceptance test. **PASS** means the case was actually executed and passed at the commit shown. **NOT RUN** means it was specified but not executed. Rows below record where each case first passed; the merged-main run above supersedes them for automated cases.

Status snapshot: November 13, 2026.

**Merged-main run:** all feature PRs (#98–#103) are merged. On `main` at `37b1cf4`, `npm test` passed 15 suites / 138 server tests and 10 suites / 69 client tests, and `npm run build` passed. That covers every automated case in the table below, including #92's and #96's suites, now on `main`. Manual browser cases are as listed per row. The merged-main browser check was a smoke test of navigation, jobs, analytics and notifications, not the full demo script.

| Story / issue | Owner | Automated acceptance cases | Manual / browser | Status |
|---|---|---|---|---|
| #91 posting lifecycle and authorization | Haroune | `acceptance-sprint3.test.ts` › **AT-S3-91**; `posting-lifecycle.test.ts` (11); `RecruiterDashboard.test.tsx` (deadline, reopen and delete-wording cases) | Deadlines and states on the recruiter dashboard ([stack validation](STACK_VALIDATION.md)) | Automated PASS locally at `22feefa`; browser PASS at `2e24b55`. GitHub CI pending on its PR. |
| #94 recruiter dashboard and applicant review | Maliheh | **AT-S3-94**; `applicant-review.test.ts` (5); `RecruiterDashboard.test.tsx` (counts, filters, stale response, cover letter) | Review, status change, filters and empty state ([stack validation](STACK_VALIDATION.md)) | Automated PASS locally at `22feefa`; browser PASS at `2e24b55`. CI pending. |
| #93 notifications; US-11 reminders (#11) | Soudabeh | **AT-S3-93**; **AT-US11-1 (#66)**; **AT-US11-2 (#67)**; `notifications.test.ts` (9); `NotificationsPage.test.tsx` (5); notification cases in `Navigation.test.tsx` and `JobsPage.test.tsx` | Reminder, new-application notice and interview invitation ([stack validation](STACK_VALIDATION.md)) | Automated PASS locally at `22feefa`; browser PASS at `2e24b55`. CI pending. |
| #92 AI job-matching suggestions (Sprint 3 slice) | Ahmad | `match-suggestions.test.ts` (24, mocked provider); `MatchSuggestions.test.tsx` (3) | Consent gating and missing-key error PASS. Cases that need a real provider key are NOT RUN. ([MVP doc](AI_JOB_MATCHING_MVP.md) on PR #98) | PASS in GitHub CI on PR #98 head `6e84abd` (run 43349364232). Not on this branch. |
| #96 job-seeker analytics; US-10 (#10, AT #64/#65) | Amal | `application-analytics.test.ts` (8); `AnalyticsPage.test.tsx` (6) | Amal's executed browser checks (`ANALYTICS_VALIDATION.md` on PR #99) | PASS in GitHub CI on PR #99 head `384eb3a` (run 43334073059). Not on this branch. |
| #95 CI and regression | David | The CI workflow: clean install, `db:deploy` + `db:seed` + schema-drift check, `npm test`, `npm run build`, and a job summary with the commit and each step's outcome | Deploy, seed and drift check run locally against a fresh throwaway database | Local PASS. GitHub run happens on this PR. |
| #97 integration, board and demo | Tudor | Not code: the integrated flow is covered by AT-S3-91/93/94 | Demo script steps (#97 PR) | NOT RUN until the PRs merge. |

### Executed on `22feefa` (this branch; includes #91, #94, #93)

```text
npm test (server)  PASS 13 suites / 102 tests
npm test (client)  PASS 8 suites / 56 tests
npm run build      PASS server + client
```

Environment: macOS, Node 24.21.0, npm 11.19.0, PostgreSQL 17 (Docker Compose). AI-assisted run from Ahmad's account; not independent QA.

## Open specifications (NOT RUN)

- AT-US13-1/2 (#70, #71, AI resume feedback): automated tests were added with US-13 (see docs/sprint-3/AI_RESUME_FEEDBACK.md); they stay NOT RUN here until the PR is merged and QA records the execution on that commit. Live-provider steps need a test key.
- AT-US14-1/2 (#72, #73, skills comparison): future scope. The D-003 proposal to replace resume feedback with job matching was withdrawn on 2026-11-13.
- AT-US07-1/2 (#58, #59, saved jobs) and AT-US15-1/2 (#74, #75, company profiles) remain future scope.

## Rules applied

- Fixtures are synthetic. CI sets `GEMINI_API_KEY` empty, so no live AI call is possible. No real resumes or credentials are used.
- A case is PASS only with a commit and executed output. Browser cases list what was not run.
- After the PRs merge, rerun everything on the merged `main` commit and update this table. Until then, no Sprint 3 story is accepted.
