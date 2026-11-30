# Sprint 4 plan and traceability (#116)

Owner: Tudor. Snapshot: integration branch at `52f2e5280af7a3c5a3f2331e7e3aa560a7866095` (30 November 2026). PR heads and merge commits below are copied from GitHub. “PR-reported” describes checks reported by that PR's author. GitHub Actions CI for this docs PR completed successfully on the PR head; exact results are recorded under Current-run evidence. Local commands could not run because the Codex PowerShell launcher failed.

## Work packages

| Package / owner | Issue | Merged PR; head commit (merge commit) | Tests added or coverage | Status and NOT RUN |
|---|---|---|---|---|
| AI matching quality and privacy (Ahmad) | #108 | #121; `be3d191889cae1db1c292501b323a09e45ace1f0` (`28e3e81f06e9b383bab100f8bd12f94240ac0d1a`) | `server/test/match-suggestions.test.ts`: 3 tests for gaps, whole-word/case behavior, and prompt rule; `client/src/features/jobs/MatchSuggestions.test.tsx`: names notice test. | Merged. PR reports its full server run was intermittently non-green; matching test passed alone 7/7. Fresh full-suite run, browser walkthrough, independent review, and author's AI log/contribution record: **NOT RUN**. Resume-based matching still needs TA approval before merge to main. |
| Search, analytics and Hooks fixes (Amal) | #96, #114 | #123; `744a973504405aeed038fb6352e890e7e5777c05` (`a6902a611facf5dee82a2cf5b7a5238bf1e85daa`) | `AnalyticsPage.test.tsx`, `JobsPage.test.tsx`, and `server/test/jobs.test.ts`: stale/loading, late reminder, category validation and expired listing coverage; existing analytics tests cover totals, statuses, isolation and date boundaries. | Merged. PR reports 185 server tests passed / 2 failed intermittently, client 79 passed, build passed, scoped lint 0 findings. Fresh suite and browser walkthrough: **NOT RUN**. |
| Notification contract and regression (Soudabeh) | #112 | #124; `d82aa2e168b28e746234f93aced535ff982bb59a` (`20716e9662a24d8622a52f71565e26390de942fd`) | `server/test/notifications.test.ts`: rollback when a status-change notice cannot be written; existing application and notification lifecycle coverage. | Merged. PR reports 17 server suites / 183 tests and 11 client suites / 76 tests passing, build passing; whole-repository lint and CI were **NOT RUN** in that PR. Fresh suite and browser walkthrough: **NOT RUN**. |
| Recruiter profile form and seed fix (Haroune assignment; implemented by Ahmad) | #110 | #125; `e7e690bab7d2c0519906831707906f9d403fe84e` (`13c7f4cf304e6f9e11b4b4b2d6d365efe17bd236`) | `RecruiterProfile.test.tsx`: 5 mocked-fetch tests; `Navigation.test.tsx`: 2 role/navigation tests; `server/test/recruiter-profile.test.ts`: existing 7 API tests. | Merged. PR reports client 12 suites / 86 tests passed; server first run 187/188, then 188/188; build passed. Browser walkthrough, peer review, whole-repo lint and fresh suite: **NOT RUN**. |
| Recruiter regression tests (Maliheh) | #94 | #126; `4f45a0730c1ca8584261db03226cad521e9fa727` (`39a174b2062dd660020d88ab6180f0f945b91dbd`) | `RecruiterDashboard.states.test.tsx`: deferred-request loading and empty-state coverage. Existing posting lifecycle and applicant review tests cover ownership, status, filters, counts and resume version access. | Merged. PR reports final 17 server suites / 188 tests, 13 client suites / 87 tests, build passed. Recruiter dashboard browser walkthrough, lint, peer review and fresh suite: **NOT RUN**. |
| Static analysis and CI lint (David) | #114, #95 | #127; `d926a3cf9a5aad0ab475f803387de5bebb056b1d` (`52f2e5280af7a3c5a3f2331e7e3aa560a7866095`) | `server/test/recruiter-owner-privacy.test.ts`: API responses omit internal owner ID; CI now runs `npm run lint`. | Merged. PR reports lint 0 errors / 0 warnings, server 18 suites / 189 tests and client 13 suites / 87 tests passed, build passed. CI and a fresh local suite were **NOT RUN** in this documentation session. Issue #114 remains open. |
| Plan, demo and repository map (Tudor) | #116 | This PR #128; pending | Documentation only; no tests added. | GitHub Actions CI passed on the PR head (server 18 suites / 189 tests; client 13 suites / 87 tests; lint and builds passed). Local suite, browser walkthrough and final integration PR: **NOT RUN**. |

## Human-only items and blockers

These remain open and need the responsible people:

- Independent peer reviews for Sprint 4 feature PRs, including Ahmad's AI PR #121.
- Browser walkthroughs for AI matching/resume feedback, recruiter profile/dashboard, job search and analytics. David's PR #127 reports only a manual recruiter-dashboard check.
- Each member's own Sprint 4 AI log and contribution record. Do not treat another person's work log as reviewed or complete.
- Sprint 4 meeting minutes based on actual meetings, or clearly labelled reconstructions. The Sprint 3 minutes PDF in `docs/meetings/` is a labelled simulation, not evidence of a real meeting.
- Project board and Sprint 4 milestone: **blocked** because the current assignee lacks project access.
- TA approval for resume-based matching before the integration PR can be merged to `main`.
- Issue #114 remains open; PR #127 added lint but did not close it.
- Intermittent test-setup failures have no confirmed cause. `MatchSuggestions` › “drops a late reply for a job that is no longer selected” failed once in David's full client run and passed alone. Do not edit anyone else's tests or records.
- David's Sprint 3 records are on `test/issue-95-sprint3-final-regression`, not in `integration/sprint4`.
- Maliheh's Sprint 4 AI log is still titled “(Draft)” and includes a reflection for her review.

## Current-run evidence

- GitHub reports `integration/sprint4` at `52f2e5280af7a3c5a3f2331e7e3aa560a7866095`. The supplied branch ZIP was extracted; it contains the project files but no Git metadata.
- Initial tool check: `node --version` passed (`v24.22.3`); `npm --version` and `docker --version` were not recognized before the user installed Node.js and Docker Desktop.
- The user enabled the Windows `VirtualMachinePlatform` feature and restarted. After restart, `wsl --status` no longer reported virtualization disabled; it reported WSL 1 is unsupported, which is separate from Docker's WSL 2 backend.
- Retrying the project shell check failed before any command executed: the Codex PowerShell launcher reported its packaged `pwsh.exe` could not be launched inside the sandbox (Win32 error 2). This is an execution-environment error; no post-install Node/npm/Docker version checks were obtained.
- The local `npm ci`, database generation/deploy/seed, `npm test`, `npm run build`, and `npm run lint` commands remain **NOT RUN** because the Codex PowerShell launcher failed before command execution.
- GitHub Actions CI for PR #128 commit `e6ad7f933f5713e03b1a04a8c2a218bf4208a301` completed successfully in run **#147** (`46535614643`): dependency installation, ESLint (0 errors required), Prisma client generation, migrations/seed/schema drift checks, server tests (**18 suites / 189 tests passed**), client tests (**13 suites / 87 tests passed**), and server/client builds all passed. The output includes expected mocked Gemini HTTP error warnings in tests; the test step still succeeded.
- This CI run is from the documentation PR head based on `integration/sprint4`, not a local run or a separate final integration PR run.

The board and milestone are outside this issue's available access. No files were moved, no minutes were written, and no code was changed.