# Sprint 4 — Static analysis report (ESLint)

**Owner:** David Ungureanu · **Branch:** `sprint4/david-lint-clean` · **Issues:** Refs #114, Refs #95
**Tool:** ESLint 10 (flat config `eslint.config.js`, unchanged) with `typescript-eslint` and `eslint-plugin-react-hooks` 7.
**Rules followed:** no edits to `eslint.config.js`, no `eslint-disable` comments, no weakened tests or CI.

## Result

| | Errors | Warnings | Evidence |
|---|---|---|---|
| Before (`integration/sprint4` at `39a174b`) | **29** | 0 | [`eslint-before.txt`](eslint-before.txt) |
| After (this branch) | **0** | 0 | [`eslint-after.txt`](eslint-after.txt) |

Both files were recorded on Windows with `cmd /c "npx eslint . > <file> 2>&1"`, so they hold ESLint's exact output.
The only other line in them is Node's `MODULE_TYPELESS_PACKAGE_JSON` notice about `eslint.config.js` (see "Not changed").

CI now runs `npm run lint` (`eslint .`) right after `npm ci` and lists its outcome in the job summary, so a new error fails the pipeline.

## Fixes

| # | Rule | File (line before) | Problem | Fix | Commit |
|---|---|---|---|---|---|
| 1 | `react-hooks/set-state-in-effect` | `client/src/App.tsx` (52) | Unread badge reset inside an effect | Reset moved to `openAccount()`; the effect sets state only in its async refresh callback | `0d0826b` |
| 2 | `react-hooks/set-state-in-effect` | `client/src/features/applications/ApplicationsPage.tsx` (34) | Initial load set state synchronously in the effect | Shared `fetchLists()`; the effect only sets state in promise callbacks | `b5e0c56` |
| 3 | `react-hooks/set-state-in-effect` | `client/src/features/notifications/NotificationsPage.tsx` (26) | Loading/error reset inside the list effect | Reset moved to `showFilter()` / `refresh()`, called by the buttons and after actions | `43c5c9b` |
| 4–5 | `react-hooks/set-state-in-effect` ×2 | `client/src/features/profile/ResumeFeedback.tsx` (24, 28) | Selection reset and stale-ID clear inside effects | React's "adjust state when a prop changes" pattern during render; the effect keeps only the late-reply counter (a ref) | `75f87e6` |
| 6 | `react-hooks/refs` | `client/src/features/recruiter/RecruiterDashboard.tsx` (42) | Ref written during render | Ref updated in an effect | `3370f87` |
| 7 | `react-hooks/set-state-in-effect` | same file (63) | Applicant list cleared inside the fetch effect | Cleared during render when posting, filters or Retry change | `3370f87` |
| 8 | `react-hooks/immutability` | same file (89 → 112) | `closeEditor` used by the Escape effect before it was declared | Declaration moved above the effect, unchanged | `3370f87` |
| 9 | `@typescript-eslint/no-unused-vars` | `server/src/app.ts` (185) | Unused `_next` in the error handler | Kept the 4 arguments Express needs; `next(error)` when headers were already sent | `2859d1a` |
| 10 | `@typescript-eslint/no-namespace` | `server/src/auth.ts` (26) | `declare global { namespace Express }` | `declare module "express-serve-static-core" { interface Locals }`, same fields | `2859d1a` |
| 11 | `@typescript-eslint/no-unused-vars` | `server/src/routes/recruiter.ts` (77) | Unused `_ownerId` in `publicJob` | Copy the row and delete `ownerId`; same response shape | `2859d1a` |
| 12–14 | `no-undef` ×3 | `client/jest.config.cjs`, `server/jest.config.cjs`, `client/src/testStyleMock.cjs` | `module` is not defined | Configs → `.mjs` with `export default`; CSS mock → `testStyleMock.ts` | `46111c5` |
| 15–24 | `no-require-imports` ×3, `no-undef` ×7 | `server/test/fixtures/make-resume-fixtures.cjs` | `require`, `process`, `Buffer` | → `.mjs` with `import`, explicit `node:buffer` / `node:process` imports | `b561537` |
| 25–29 | `no-require-imports` ×1, `no-undef` ×4 | `server/test/support/unpdf-subprocess.cjs` | `require`, `module`, `process`, `Buffer` | → `.ts` (compiled by ts-jest like the tests), named imports only | `bd95d7b` |
| — | — | `package.json`, `.github/workflows/ci.yml` | No lint script or CI step | `"lint": "eslint ."` and a "Lint" CI step | `58ed110` |

## New test

`server/test/recruiter-owner-privacy.test.ts` (`2859d1a`): fix 11 changes how `ownerId` is removed, and the existing tests only checked it on
**create**. The new test checks that create, list and update never return `ownerId` and that all three return the same set of fields.
Synthetic data only.

## Verification (David's machine: Windows, Node v24.14.1, PostgreSQL 17 in Docker)

| Check | Command | Result |
|---|---|---|
| Lint | `npm run lint` | 0 errors, 0 warnings |
| Type check (server) | `npx tsc -p server/tsconfig.json --noEmit` | no errors (after `2859d1a`) |
| Server tests | `npm test --workspace server` | 18/18 suites, 189/189 tests (baseline 17/188 + the new privacy test) |
| Client tests | `npm test --workspace client` | 13/13 suites, 87/87 tests (same as baseline) |
| Build | `npm run build` | server `tsc` and client `tsc --noEmit && vite build` succeeded |
| Fixtures script | ran into a temp folder; `git hash-object --no-filters` vs `git rev-parse HEAD:…/synthetic-resume.pdf` | identical PDF (`fcb330f8…`) |
| Manual UI check | Recruiter dashboard in the browser, synthetic recruiter account | Escape closes the posting form and the delete dialog; status filters and Clear filters reload the list |

The tests use the mocked AI provider only; `GEMINI_API_KEY` was not set.

## Not changed / notes for the team

- **`MODULE_TYPELESS_PACKAGE_JSON` notice.** Node prints it because the root `package.json` has no `"type"`. Adding `"type": "module"` would
  silence it but changes how every root `.js` file loads, so it is left as a suggestion.
- **Flaky client test.** `MatchSuggestions.test.tsx` › "drops a late reply for a job that is no longer selected" failed once in a full
  client run and passed in every other run (alone 3/3, with and without the ApplicationsPage change). The test waits for a heading that the
  job list already shows, so it can continue before the details panel has loaded. Not fixed here (owner: JobsPage).
- **DOCX fixture is not byte-reproducible.** `make-resume-fixtures` passes `date` to `generateAsync`, which JSZip ignores, so each run
  writes new ZIP timestamps. File contents are identical; the original `.cjs` script behaved the same. The committed fixtures were not regenerated.
- **Line endings.** Git on Windows checks the synthetic PDF fixture out with CRLF line endings (no `.gitattributes`). Tests pass;
  a `*.pdf binary` rule would avoid it. Left as a suggestion.
- **`act(...)` warnings** from `App.tsx` in `Navigation.test.tsx` existed before this work and are unchanged.
