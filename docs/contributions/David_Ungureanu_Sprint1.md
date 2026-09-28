# David Ungureanu · Sprint 1 contribution record

**Role:** Technical QA and demo verification (Repository/Review Coordinator & QA Lead)
**GitHub:** `DaveUngu`

No hours are claimed. All references below can be checked in the repository.

## Work completed

| Contribution | Evidence | Status |
|---|---|---|
| GitHub Actions CI workflow: install, test and build on every PR and push to `main` (Issue #23) | Commit `ef906b6`; PR #23, reviewed and merged by Tudor with all checks passing | Merged |
| Initial test strategy (`docs/process/TEST_STRATEGY.md`) and updated `tests/README.md` | Commit `3ed72f5` (PR #23) | Merged |
| Personal AI log folder | Commit `ae4a2e4` (PR #23) | Merged |
| Clean install and test run on `main` | 2026-09-27 on `9df1505`: `npm ci` OK (514 packages, 0 vulnerabilities), `npm test` 6/6 passed, `npm run build` OK | Done |
| Eight regression tests for US-03/US-04: DOCX accepted, 5 MB boundary, oversized file rejected (413), missing file (400), unknown resume (404), profile validation edge cases | `server/test/resume-upload-limits.test.ts` (this PR); 13/13 server and 1/1 client tests pass | In review |
| Test strategy corrected to match the repository: branch protection "not verified", registration/login not implemented, coverage table updated | `docs/process/TEST_STRATEGY.md` (this PR) | In review |
| Manual browser verification of the Sprint 1 demo features on `3ca5ff3` (Windows 11, Chrome 153): 10/10 checks passed; registration/login absent | `docs/sprint-1/FINAL_DEMO_VERIFICATION.md` (this PR) | In review |
| Sprint 1 AI log (Markdown and PDF, entries AI-001 to AI-006) | `AI_Log/David_Ungureanu/` (this PR) | In review |

## Reviews

No pull-request reviews by me are recorded for Sprint 1.

## Issues opened

None. No application defects were found in the checks above; the known gaps are listed below and already tracked.

## Limitations and open items

- Registration, login and logout were not on `main` at the tested SHA, so they could not be verified (Issues #1, #2; owner Haroune).
- Branch protection on `main` was not verified.
- The setup documents' Node version requirement is inaccurate (Issue #31, found by Amal).
- AI assistance (Claude) was used for the CI workflow, the tests, the test strategy and the verification report; see my AI log for prompts, validation and decisions.
