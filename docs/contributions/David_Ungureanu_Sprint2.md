# David Ungureanu · Sprint 2 contribution record

**Role:** Technical QA and demo verification
**GitHub:** `DaveUngu`
**Task:** #44 (CI, integrated acceptance tests and demo verification); tracker #38
**QA pull request:** #86, branch `test/issue-44-qa-ci-acceptance`, review requested from Tudor

All references below can be checked in the repository.

## Time spent

**Approximately 3 to 4 hours in total** for Sprint 2 (my own estimate). This covers all the work below; I did not break it down by activity. The work was done on October 25, 2026, in several sessions between 14:01 and 22:52 (times from my AI log).

## Work completed

| Date | Contribution | Evidence | Validation / status |
|---|---|---|---|
| 2026-10-25 | Verified a clean setup: Docker PostgreSQL (development database and isolated `careerconnect_test` database), install, Prisma generate, migrate and seed, build | [Acceptance results, Commands](../sprint-2/ACCEPTANCE_RESULTS.md#commands-and-results); AI log AI-S2-003 | All setup commands and `npm run build` passed on Windows 11, Node.js 24.14.1 |
| 2026-10-25 | Found and fixed a test-setup defect: Jest did not load the local `.env`, so every server suite stopped at the test-database guard. The `_test` guard is unchanged | Commit `02c43f4`, [`server/test/env.ts`](../../server/test/env.ts) | Before the fix: 6/6 server suites failed, 0 tests run. After: all suites pass |
| 2026-10-25 | Corrected the Node.js prerequisite (#31) and the PostgreSQL setup notes | Commit `b955e45`; [README.md](../../README.md), [server/README.md](../../server/README.md), [RUN_AND_DEMO.md](../lab-2/RUN_AND_DEMO.md) | Checked against the engine requirements of Prisma 7 and Vite 7 in the lockfile |
| 2026-10-25 | Merged main into the QA branch twice, resolving the README and demo-guide conflicts the first time | Commits `c69ee8b`, `a8683d7` | `npm test` passed after each merge |
| 2026-10-25 | Wrote the integrated acceptance suite: one test for each of the 18 active specifications, run through the real API against PostgreSQL. It covers account isolation, duplicates, closed jobs, retained resume versions and restart persistence, and checks that View PDF is served inline | [`server/test/acceptance-sprint2.test.ts`](../../server/test/acceptance-sprint2.test.ts); commits `0d4f71b`, `6fb704b` | 18/18 passed; full server suite 72/72 |
| 2026-10-25 | Verified CI against the isolated PostgreSQL test database | GitHub Actions run #52 on `0d4f71b` | Passed |
| 2026-10-25 | Executed the acceptance cases on identified commits: API cases on `0d4f71b` and `a8683d7`, browser checks M1–M10 in Chrome. Diagnosed View PDF as a browser setting, not a defect. Retested M5–M7 after PR #85 merged | [`docs/sprint-2/ACCEPTANCE_RESULTS.md`](../sprint-2/ACCEPTANCE_RESULTS.md) | API 18/18; browser 9/10 passed, 1 partly run (M7); 12 deferred specifications NOT RUN |
| 2026-10-25 | Recorded defects and findings: two defects fixed (D1, D2), one environment issue (E1), four findings (npm audit advisories, CI action runtime, error wording, `.gitignore`) | [Acceptance results, Defects and findings](../sprint-2/ACCEPTANCE_RESULTS.md#defects-and-findings) | Recorded in PR #86 |
| 2026-10-25 | Sprint 2 AI log, Markdown and PDF (AI-S2-001 to AI-S2-007) | [`AI_Log/David_Ungureanu/`](../../AI_Log/David_Ungureanu/) | In PR #86 |

## Reviews

None by me in Sprint 2. PRs #77 and #79 were already merged when I started, and PR #76 was merged by the team (`da0257c`) before I reviewed it.

## Issues opened

None. Defects D1 and D2 were fixed directly on the QA branch. The npm audit advisories (O1) still need an issue.

## Limitations and open items

- M7 was only partly run in the browser (Under Review and Interview). Offered, Rejected and the restart step are covered by the automated test only. Several specifications' browser steps were not run separately; they are listed in the acceptance results.
- The acceptance issues are not closed, and their results are not yet commented on each issue.
- The npm audit advisories (O1) and the CI action runtime warning (O2) are not fixed.
- AI assistance (Claude) was used for the tests, the documentation fixes, the acceptance results and these records. See my AI log for the prompts, validation and decisions.
