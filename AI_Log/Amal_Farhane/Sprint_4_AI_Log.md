# Amal Farhane - Sprint 4 AI Usage Log

**Team member / responsible person:** Amal Farhane (@Magnolias-ui)  
**Sprint / project:** 4 / CareerConnect, SOEN 341  
**AI tool:** Codex desktop
**Implementation timing:** Associated commit date; session date unavailable. 2026-11-26, America/Toronto (commit metadata).  
**Log prepared and GitHub evidence checked:** 2026-11-30, America/Toronto  
**Human time:** 2 hours total, reported by Amal, covering her Sprint 4 work. No per-task breakdown was supplied.  
**Status:** Approved by Amal for publication.

Earlier draft/approval-pending statements inside historical entries and submitted prompts describe prior preparation stages; they are superseded by this publication approval.

## Provenance and limits

This records AI-assisted implementation, test coverage, static analysis, integration and handoff from this implementation chat. Prompts below are genuine submitted requests, with typography and Markdown/paste escaping normalized. An implementation-prompt excerpt is retained in Appendix A. Local credential placeholders are redacted; the operational rules, pull-request instructions and report-back checklist are omitted at Amal's request. Relevant responses are identified as excerpts or summaries. Authorization and assessments relayed within submitted prompts are retained; separate private conversations and the troubleshooting chat are excluded.

Credentials and prior-sprint work are excluded. Local test failures are retained as validation outcomes without reproducing the troubleshooting transcript or speculative diagnoses. Human reflection, independent manual QA, feature-browser checks and screenshots are not invented. PDF layout inspection is document QA, not application-browser testing.

The repository format was checked against `AI_Log/README.md`, `AI_Log/TEMPLATE_Sprint_AI_Log.md`, `AI_COLLABORATION.md`, and `CONTRIBUTING.md`. The log uses the required personal-entry fields. Existing entries and prior-sprint files are preserved.

## Evidence and current GitHub snapshot

These are read-only lookups made while preparing this log, not newly executed feature checks.

| Record | Verified evidence |
|---|---|
| [PR #123](https://github.com/madmalli05/SOEN341-Randoms/pull/123) | Merged into `integration/sprint4` on 2026-11-27. Recorded head: `744a973504405aeed038fb6352e890e7e5777c05`; merge commit: `a6902a611facf5dee82a2cf5b7a5238bf1e85daa`. Six changed files. |
| [PR #121](https://github.com/madmalli05/SOEN341-Randoms/pull/121) | Merged before the final rebase. Integration merge commit: `28e3e81f06e9b383bab100f8bd12f94240ac0d1a`. |
| [Test and build CI](https://github.com/madmalli05/SOEN341-Randoms/actions/runs/45940785458/job/140314351113) | Completed successfully for head `744a973`; logs show 17 server suites / 187 tests, 11 client suites / 79 tests, and both builds passed. CI finished on 2026-11-27 UTC, which was 2026-11-26 in America/Toronto. |
| [Issue #96](https://github.com/madmalli05/SOEN341-Randoms/issues/96) / [Issue #114](https://github.com/madmalli05/SOEN341-Randoms/issues/114) | Both currently closed. PR #123 used `Refs`, without auto-closing directives. Their present state does not establish every manual acceptance item. |
| [Public PR review record](https://github.com/madmalli05/SOEN341-Randoms/pull/123#pullrequestreview-6123795780) | Post-merge `COMMENTED` review by @madmalli05 (Ahmad), explicitly described as AI-assisted source inspection. It is not an `APPROVED` review; see scope and pending items below. |

### Post-merge review scope and remaining acceptance

Reviewer: @madmalli05 (Ahmad). The [public review](https://github.com/madmalli05/SOEN341-Randoms/pull/123#pullrequestreview-6123795780) inspected the jobs/analytics state-reset changes, cancellation, late-reminder handling and added tests. It identifies coverage for stale metrics, reminder responses, invalid categories and expired jobs. The reviewer explicitly did not rerun the suite or perform a browser review. This is a recorded, AI-assisted source review, not independent manual acceptance or a formal approval.

The following remain **PENDING**:

- **Intermittent late-match regression:** `MatchSuggestions` / "drops a late reply for a job that is no longer selected". The [Sprint 4 plan](https://github.com/madmalli05/SOEN341-Randoms/blob/main/docs/sprint-4/SPRINT_PLAN.md) reports one failure in David's full client run and a subsequent isolated pass; this is teammate-reported evidence, not a test executed for this log. The PR review still requests investigation. This client-test concern is distinct from the local server registration/notification failures recorded below. Its cause and resolution are not established by the passing CI run at `744a973`.
- **Final-main browser acceptance:** the review and [Sprint 4 demo guide](https://github.com/madmalli05/SOEN341-Randoms/blob/main/docs/sprint-4/DEMO_SCRIPT.md) leave browser walkthroughs outstanding. A passing feature-head CI run and a merged PR do not establish browser acceptance on the final `main` SHA.

No newer completion evidence for either item was found in the PR #123 timeline, current Sprint 4 plan/demo guide or #96 comments inspected for this log. Neither item was rerun, fixed or marked complete during preparation.

## Entry AI-S4-001 - Hooks fixes, coverage and calendar documentation

**Task ID/title:** Refs #96 and #114 - Wave 1 job search, analytics and lint package  
**Date:** Associated commit date; session date unavailable. 2026-11-26, America/Toronto (commit metadata).  
**Purpose of AI use:** Inspect existing features, fix assigned Hooks findings, check required coverage, add only missing tests, document calendar rules and prepare one focused PR  
**AI tool:** Codex desktop  
**Related issue/PR/commit:** #96; #114; PR #123; pre-#121 head `c71780830b0ff6ccf100b8cab525de15b9c24ab5`  
**Responsible person:** Amal Farhane

### Complete prompts

> update the local copy to the exact copy of integrations and work from there

The subsequent implementation request is retained as an explicitly shortened excerpt in Appendix A.

### Relevant AI response and suggested content

Recorded response excerpt:

> Baseline checks passed: 182 server tests, 76 client tests, and both builds. Lint found six errors in the two assigned folders.

Recorded response excerpt after the edits:

> The assigned folders now have zero lint findings, and all 21 focused component tests passed, including AI matching. Both builds passed too.

Codex proposed and implemented resets in the user event handlers that initiate requests, keeping effects for asynchronous external work. It retained request cancellation, stale-result protection, navigation/Apply and AI preview/consent/generation contracts. The shown-job ref moved out of rendering into an effect, and selection changes invalidate it immediately. Moving matching resets also removed a duplicate preview reset. Obsolete resume-list callbacks are ignored.

| File changed in PR #123 | AI-assisted change |
|---|---|
| `client/src/features/jobs/JobsPage.tsx` | Move listing, detail, reminder and selection resets into initiating handlers; synchronize the shown-job ref outside rendering. |
| `client/src/features/analytics/AnalyticsPage.tsx` | Reset loading/data/error in query and retry handlers; avoid entering loading when clearing an already unchanged query. |
| `client/src/features/jobs/JobsPage.test.tsx` | Add delayed reminder-update coverage when the user selects another posting, including immediate loading and hidden old Apply state. |
| `client/src/features/analytics/AnalyticsPage.test.tsx` | Add stale-metric/loading and repeated-clear regression coverage. |
| `server/test/jobs.test.ts` | Add rejection of an overlong category and exclusion of expired active postings from combined-filter listings and details. |
| `docs/sprint-3/APPLICATION_ANALYTICS.md` | Clarify UTC analytics buckets versus Montreal calendar days (`America/Toronto`) for deadlines and reminders. |

Coverage inspection found existing jobs tests for combined keyword/location/category, pagination, no matches and closed postings. Existing analytics tests already covered totals, all five statuses, an empty account, account isolation, UTC/DST/date boundaries and database-session timezone independence. No duplicate analytics server tests were added. The matching panel remained Ahmad's feature; this package did not implement or change its matching rules. No lint configuration, dependency, database schema or authentication change was made.

### Recorded validation - not rerun for this log

Environment: local macOS; Node v24.21.0; npm 11.19.0; PostgreSQL 17 Docker development/test containers. Synthetic fixtures only; the live AI key remained empty and AI tests used the existing mocked provider. Setup completed with `npm ci`, Prisma generation, three existing migrations and the repository synthetic seed.

| Check | Recorded result |
|---|---|
| Baseline `npm test` at `06616ae90b5ff0afeab1ddfb923cf14116753eaa` | 17 server suites / 182 tests and 11 client suites / 76 tests passed. |
| Baseline `npm run build` | Both builds passed before source changes. |
| `npx eslint client/src/features/analytics client/src/features/jobs` | Before: 6 errors, 0 warnings (analytics 1, jobs 5; five `set-state-in-effect` findings and one `refs` finding). After: 0 findings. |
| `npm test` at pre-#121 head `c717808` | 17 server suites / 184 tests and 11 client suites / 78 tests passed. |
| `npm run test --workspace client -- --runTestsByPath src/features/jobs/JobsPage.test.tsx src/features/jobs/MatchSuggestions.test.tsx src/features/analytics/AnalyticsPage.test.tsx` | 3 suites / 21 tests passed, including the then-existing 4 matching tests. This is the pre-#121 count, not the later rebased count. |
| `npm run build` at `c717808` | Both builds passed after rebasing onto integration `64c392eada6c1c40cb08366f6f7af3af2427f2ea`. |
| `npx eslint server/test/jobs.test.ts`; `git diff --check` | Passed. |

### Decision

Modified and implemented: move state resets rather than suppress lint or rebuild existing features. Added only the coverage gaps found. Committed and opened PR #123 under Amal's implementation authorization; final integration and review remained separate from that initial handoff.

### Reflection

Amal's personal reflection was not supplied. No personal learning statement or human acceptance is attributed to her.

## Entry AI-S4-002 - Rebase after #121 and preserve both changes

**Task ID/title:** #96 / #114 - integrate the Wave 1 branch after Ahmad's matching PR  
**Date:** Associated commit date; session date unavailable. 2026-11-26, America/Toronto (commit metadata).  
**Purpose of AI use:** Safely rebase, compare changes and validate without overwriting teammate work  
**AI tool:** Codex desktop  
**Related issue/PR/commit:** PR #121; PR #123; [rebased head 744a973](https://github.com/madmalli05/SOEN341-Randoms/commit/744a973504405aeed038fb6352e890e7e5777c05)  
**Responsible person:** Amal Farhane

### Complete prompts

> Rebase my branch `sprint4/amal-search-analytics-lint` onto `origin/integration/sprint4`. Preserve both sets of changes in JobsPage.tsx.
>
> Run `git fetch origin`, switch to my branch, and rebase. Then run `npm test` and `npm run build`. If both pass, push with `git push --force-with-lease`. Do not merge PR #123.

> If validation fails report failure before pushing.

### Relevant AI response and suggested content

Recorded response excerpt:

> The rebase completed without conflicts. Your lint fixes are unchanged, and Ahmad's names notice is present in JobsPage.

The assistant fetched origin, switched to the requested branch and rebased onto `28e3e81`, the merge of #121. `git range-diff` showed the feature patch unchanged from `c717808` to `744a973`. Comparing JobsPage before and after the rebase showed Ahmad's additional names notice retained alongside Amal's reset/ref changes. Existing untracked files were preserved.

### Recorded validation - not rerun for this log

- The first root `npm test` on `744a973` had 186 server tests passed and one failure: `deadline reminders > respects the preference, dismissal, opting out, applying and closed postings`, at `server/test/notifications.test.ts:188`, expected HTTP 200 but received 404. The root command did not reach client tests.
- Both builds passed. Assigned-folder lint had 0 findings; `git diff --check` passed.
- The assistant reported the failure and withheld the push under the instruction then in force. No code or assertions were changed to make validation pass.

### Decision

Accepted rebase; rejected pushing at that stage because the original validation condition was not met. This was a recorded execution decision, not a claim of human QA approval.

### Reflection

Amal's personal reflection was not supplied. The cause of the intermittent failure was not independently confirmed; no diagnosis is invented here.

## Entry AI-S4-003 - Separate client validation, authorized push and CI handoff

**Task ID/title:** #96 / #114 - transparent validation evidence and PR #123 handoff  
**Date:** Associated commit date; session date unavailable. 2026-11-26, America/Toronto (commit metadata).  
**Purpose of AI use:** Run the requested checks, report failures accurately, publish only after authorization and inspect the new CI result  
**AI tool:** Codex desktop  
**Related issue/PR/commit:** PR #123; head `744a973`; CI job `140314351113`  
**Responsible person:** Amal Farhane

### Complete prompts

> Since the root npm test stops after a server failure, run the client tests separately too:
> npm test
> npm run test --workspace client
> If everything passes, or the only failure is that same 404 and the file passes when run alone, push the rebased branch. mention in the PR which it was:
> git push --force-with-lease
> GitHub's CI on the pushed commit is the clean-environment result.Also run `npm run build`. Stop if any other failure occurs. Check the new CI result after pushing. Do not change code or merge PR #123.

> Ahmad, the branch owner, authorizes pushing the rebased branch now using `git push --force-with-lease`.
>
> Update PR #123: the rebased server run had 185 passed and 2 failed-registration returned 401/404 in unchanged recruiter tests. Ahmad identifies these as known intermittent failures; the cause was not independently confirmed. All 79 client tests and both builds passed.
>
> Check CI on the new commit. If green, report back so Ahmad can merge. If CI fails, report the failing test names and messages, especially any tests changed in this PR. Do not fix code or merge anything.

### Relevant AI response and suggested content

The assistant first stopped because the next root run had failures outside the permitted single-404 exception. It ran client tests separately, kept the failures in the handoff and did not change production code or weaken tests. After the later explicit authorization, it pushed with a lease pinned to the expected old remote head, updated PR #123 and waited for CI on `744a973`.

Recorded response excerpt after inspecting CI:

> CI passed on `744a973`: all 187 server tests and 79 client tests passed, and both builds passed. No tests changed in this PR failed.

### Recorded validation and outcome - not rerun for this log

| Check on rebased head `744a973` | Actual recorded result |
|---|---|
| Latest local `npm test` | 15 server suites passed, 2 failed; 185 tests passed, 2 failed. Client tests were not reached by the root command. |
| Local failure 1 | `server/test/recruiter.test.ts`, "rejects applications to closed postings and cannot delete postings with applicants": registration at line 28 expected 201 Created, received 401 Unauthorized. |
| Local failure 2 | `server/test/recruiter-profile.test.ts`, "recruiter professional profile > keeps updates after logout, log-in and a server restart": registration at line 17 expected 201 Created, received 404 Not Found. |
| Separate `npm run test --workspace client` | All 79 tests / 11 suites passed. |
| Local `npm run build` | Server and client builds passed. |
| [GitHub CI on the pushed head](https://github.com/madmalli05/SOEN341-Randoms/actions/runs/45940785458/job/140314351113) | 17 server suites / 187 tests and 11 client suites / 79 tests passed; both builds passed. No changed PR test failed in that run. |

The recruiter files that failed locally were unchanged by PR #123. The user reported Ahmad's assessment that they were known intermittent failures; that assessment is attributed, not an independently established root cause. Green CI does not erase the earlier local failures or establish their cause.

### Decision

Modified publication decision after explicit user authorization: push the rebased commit with `--force-with-lease`, disclose the local failures and the passing clean-environment result, and leave merging to Ahmad. The assistant did not merge PR #123. The current GitHub snapshot now reports a later merge; that is verified repository state, not an action performed in this log-writing session.

### Reflection

Amal's personal reflection was not supplied. No independent review, browser acceptance or manual test by Amal is inferred from CI or merge status.

## Entry AI-S4-004 - Prepare this personal log and matching PDF

**Task ID/title:** Amal's Sprint 4 AI usage documentation for PR #123  
**Date:** 2026-11-30, America/Toronto  
**Purpose of AI use:** Organize genuine implementation evidence using the repository entry format and prepare reviewable Markdown/PDF artifacts  
**AI tool:** Codex desktop  
**Related files:** `AI_Log/Amal_Farhane/Sprint_4_AI_Log.md`; `AI_Log/Amal_Farhane/Sprint_4_AI_Log.pdf`  
**Responsible person:** Amal Farhane

### Complete prompt

> Prepare my Sprint 4 AI Usage Log as Amal Farhane, following the repository instructions and teammate log format.
>
> Create or update only:
>
> - `AI_Log/Amal_Farhane/Sprint_4_AI_Log.md`
> - `AI_Log/Amal_Farhane/Sprint_4_AI_Log.pdf`
>
> Use genuine prompts, relevant outputs, changes, validation and decisions from this implementation chat. Include PR #123's Hooks fixes, coverage checks, lint reduction from 6 to 0, rebase after #121, local intermittent test failures and the successful CI run at `744a973` (187 server tests, 79 client tests and both builds passed).
>
> Verify current GitHub evidence. Clearly distinguish recorded results from checks run now. Do not invent missing prompts, hours, reflections, reviews or browser checks. Do not include private teammate messages or the separate troubleshooting conversation. Preserve any existing entries and prior-sprint files.
>
> Generate the matching PDF and visually check its layout. Show both files and the Git diff for my approval.
>
> Do not change application code, rerun tests, commit, push, open a PR or publish anything.

Additional user instruction during preparation:

> Check the post-merge review comment on PR #123. Record its reviewer, scope and limitations accurately. Include the intermittent late-match test and final-main browser acceptance as pending unless newer evidence confirms completion. Do not rerun or fix them during this log-preparation task.

### Relevant AI response and suggested content

The assistant organized genuine prompts, outputs and decisions into four entries, checked current PR/CI/issue and public review evidence, retained both post-merge review items as pending, and prepared only this Markdown/PDF pair. It followed the repository/teammate format without inventing hours, personal reflections or executed acceptance checks.

### Checks made now

- Read-only GitHub checks: PR #123's six changed filenames, merged state and exact head; #121's merge; CI success and 187/79 counts; #96/#114 states and #96 comments; the public `COMMENTED` review record; and current Sprint 4 plan/demo records. Historical plan statements such as "#114 remains open" do not override its currently closed GitHub issue state.
- Completed document checks for the initial draft: compared Markdown/PDF text and links, rendered and visually inspected all 11 PDF pages, inspected the full review diff, and verified preservation hashes for prior logs and unrelated files. Regenerated-artifact checks are reported separately in the revision handoff.
- No application tests, builds, lint, browser scenarios or feature screenshots are run for this documentation task. Earlier command results above are historical evidence, not new executions.

### Decision

Drafted for Amal's review. No commit, push, PR, publication, merge or issue change is authorized by this documentation request. Human approval of this log remains pending.

### Reflection

Amal's personal reflection has not been supplied; no first-person reflection is generated. Human time is now recorded as the combined 2-hour total reported by Amal, without a per-task breakdown.

## Entry AI-S4-005 - Polish personal records and record Amal's reported time

**Task ID/title:** Sprint 4 personal AI log and contribution record for PR #123  
**Date:** 2026-11-30, America/Toronto (this documentation session)  
**Purpose of AI use:** Apply requested provenance/date corrections, record Amal's human-time report and prepare three reviewable personal documents  
**AI tool:** Codex desktop  
**Related files:** This Markdown/PDF pair; `docs/contributions/Amal_Farhane_Sprint4.md`  
**Responsible person:** Amal Farhane

### Complete submitted prompt

> Polish Amal Farhane’s Sprint 4 AI-log Markdown/PDF and prepare her contribution record. Do not publish anything.
>
> Read repository instructions and existing personal records first. Preserve unrelated work and prior entries. Modify only:
>
> - `AI_Log/Amal_Farhane/Sprint_4_AI_Log.md`
> - `AI_Log/Amal_Farhane/Sprint_4_AI_Log.pdf`
> - `docs/contributions/Amal_Farhane_Sprint4.md` — reuse if present; otherwise create using the existing teammate contribution format.
>
> For the AI log:
>
> 1. Remove “Unlike reconstructed prompts in some teammate records…” and unnecessary comparisons with teammates.
> 2. Where dates were inferred from commit metadata, label them “Associated commit date; session date unavailable.” Preserve independently verified commit, CI and merge dates as such.
> 3. Clarify: “Authorization and assessments relayed within submitted prompts are retained; separate private conversations and the troubleshooting chat are excluded.” Do not add private messages.
> 4. Describe document checks as completed only when actually performed. Compare the Markdown/PDF content and links, visually inspect every regenerated PDF page, and inspect the Git diff.
> 5. Preserve genuine submitted prompts and accurately identified response excerpts/summaries. Do not silently rewrite historical prompts.
> 6. Preserve the final CI results: 187 server tests, 79 client tests and both builds passed. Retain earlier local failures and the accurately attributed post-merge source review.
> 7. Keep the late-match investigation and final-main browser acceptance pending unless newer verified evidence establishes completion. Do not rerun tests or browser checks.
> 8. Replace the missing-time statement with: “Human time: 2 hours total, reported by Amal, covering her Sprint 4 work. No per-task breakdown was supplied.”
>
> For the contribution record, concisely document PR #123’s Jobs/Analytics Hooks fixes, lint reduction from 6 to 0, regression coverage, timezone documentation, rebase and final CI evidence. Attribute AI assistance clearly. Use the same combined 2-hour total; do not allocate invented hours to individual tasks or invent dates, reflections or approvals.
>
> Keep draft/approval-pending labels while these documents await my review. Remove them only after I explicitly approve the final versions for publication.
>
> Regenerate the matching PDF. Show the completed records, PDF and full Git diff for approval.
>
> Do not change application code, teammates’ files or shared records. Do not rerun application tests, commit, push, open a PR, update GitHub, merge or publish anything.

### Relevant AI response and suggested content

The assistant read the repository instructions and existing personal contribution formats, removed the unnecessary comparisons from narrative text, distinguished associated commit dates from unavailable session dates, and recorded the same Amal-reported 2-hour total in both records. Historical prompt blocks and identified response excerpts were preserved. The contribution table documents the Hooks/lint work, coverage and calendar rules, rebase, local failures and final CI evidence with clear Codex attribution.

### Validation and limits

The public PR #123 review was read again and remains an AI-assisted `COMMENTED` source review with no test rerun or browser review. No newer completion evidence was returned there; both outstanding acceptance items remain pending. Existing verified commit, CI and merge dates and the 187/79 CI results are retained as recorded evidence.

Regenerated-PDF content/link comparison, visual page inspection and the full Git diff inspection are document-only checks. Their completed results accompany the revision handoff; earlier checks on the first draft are not used as proof for a regenerated PDF. No application tests, lint, builds or browser scenarios are rerun for this revision.

### Decision

Modified only the three authorized personal documents. All remain drafts awaiting Amal's explicit approval for publication. No per-task hours, new feature work, approval or reflection is inferred from the supplied combined total.

### Reflection

Amal's personal reflection remains unprovided. The reported 2-hour total is a human-time statement, not an AI-generated reflection or an estimate of agent runtime.

## Appendix A - Submitted Wave 1 implementation prompt (excerpt)

Formatting/paste escaping is normalized. The local-only password and database-URL examples are explicitly redacted; no actual credentials are recorded. The operational rules, pull-request instructions and report-back checklist have been omitted at Amal's request. The retained text below is source material, not an instruction to repeat implementation or run commands during log preparation.

Start implementing and building and finish my part for wave 1

You are an AI coding assistant working with Amal Farhane on the CareerConnect repository (SOEN 341). Amal is the author of this work. Complete the package below, open one PR, and report back. Do not ask Amal questions; where something is unclear, choose the simplest option that matches the instructions and state your choice in the PR.

Branch name: `sprint4/amal-search-analytics-lint`. Issue to reference: `Refs #96` (the Sprint 3 analytics issue; no Sprint 4 issue exists for this package). Also reference `#114`.

### What already exists (do not rebuild it)

- Job search: `GET /api/jobs` in `server/src/routes/jobs.ts`; page `client/src/features/jobs/JobsPage.tsx`; tests `server/test/jobs.test.ts`.
- Analytics: `server/src/repositories/applicationAnalytics.ts`; page `client/src/features/analytics/AnalyticsPage.tsx`; tests `server/test/application-analytics.test.ts` and `client/src/features/analytics/AnalyticsPage.test.tsx`; docs `docs/sprint-3/APPLICATION_ANALYTICS.md` and `ANALYTICS_DEMO.md`.
- Static analysis: ESLint runs with `npx eslint .`. It reports React Hooks findings in client pages, tracked in issue #114. These rules are errors in `eslint.config.js`. Do not change the config.

### Your tasks

1. **Fix the React Hooks findings in your two files.** Run `npx eslint client/src/features/analytics client/src/features/jobs` and record the findings. They were `react-hooks/set-state-in-effect` in `AnalyticsPage.tsx` (about line 20), and `set-state-in-effect` (about lines 37, 60, 72, 84) and `react-hooks/refs` (about line 45) in `JobsPage.tsx`. Line numbers have moved; use the lint output. Fix each by removing the state update from the effect: derive values during render, move the update into the event handler that causes it, or reset state with a changing `key`. Do not change behaviour. Keep the existing client tests passing. `JobsPage.tsx` also holds the AI matching panel written by Ahmad; do not change its behaviour, and re-run `MatchSuggestions.test.tsx` to prove it still passes.
2. **Check job search coverage.** Confirm `server/test/jobs.test.ts` covers keyword, location and category filters together, pagination, no results, expired or closed postings hidden, and an invalid filter value. Add the smallest test for anything missing.
3. **Check analytics coverage.** Confirm `server/test/application-analytics.test.ts` covers totals, all five statuses, an empty account, another user's data never appearing, and UTC activity buckets. Add the smallest test for anything missing.
4. **Document the rules.** If missing, add a short section to `docs/sprint-3/APPLICATION_ANALYTICS.md` stating the time-zone and bucket rules (analytics uses UTC buckets; deadlines and reminders use Montreal calendar days).
5. **Report lint numbers.** In the PR body give the lint finding count for your two folders before and after.

### Merge order note

Ahmad's wave 1 PR also edits `JobsPage.tsx`. Ahmad merges first. When he tells you it is merged, rebase onto `integration/sprint4`, resolve any conflict in favour of keeping both sets of changes, and re-run the tests before you finish.

### Acceptance for this sprint

`npm test` passes, `npm run build` passes, lint findings in your two folders are zero, and the PR is open. A browser run, screenshots and the AI log are **NOT RUN** unless you actually do them.

### Out of scope

Other pages' lint findings (David fixes those in wave 2), the AI matching behaviour, and `eslint.config.js`.

### Setup (do this first; stop and report if a step fails)

Repository: https://github.com/madmalli05/SOEN341-Randoms

1. Get the integration branch. It holds the completed Sprint 4 state (commit `06616ae`) and is created by Ahmad before wave 1:

```sh
git clone https://github.com/madmalli05/SOEN341-Randoms.git CareerConnect
cd CareerConnect
git fetch origin
git checkout integration/sprint4
git checkout -b sprint4/<NAME>-<TOPIC>
```

Use the branch name given in your section below.

2. Prerequisites (macOS, Apple Silicon): Node.js 24 (`node -v`), and either Docker Desktop with `docker compose`, or PostgreSQL 17 from Homebrew:

```sh
brew install postgresql@17
brew services start postgresql@17
psql postgres -c "CREATE USER careerconnect WITH PASSWORD '<local-only example password redacted>' CREATEDB;"
createdb -O careerconnect careerconnect
createdb -O careerconnect careerconnect_test
```

With Docker instead: `docker compose up -d --wait postgres postgres-test`.

3. Copy the environment file and check the test database line:

```sh
cp .env.example .env
```

For Homebrew, set `TEST_DATABASE_URL` to `<local-only example database URL redacted>`. For Docker, keep the example line (port 5433).
Do not set `GEMINI_API_KEY`. Only Ahmad uses the live key; everyone else's tests use the mocked provider.

4. Install, migrate, seed and check before you change anything:

```sh
npm ci
npm run db:generate
npm run db:deploy --workspace server
npm run db:seed
npm test
npm run build
```

Record the exact `npm test` counts. If `npm test` or `npm run build` fails before you change anything, stop and report the output. Do not work around it.

Troubleshooting: `P1001 Can't reach database` means PostgreSQL is not running (check `brew services list` or `docker compose ps`). `database ... does not exist` means step 2 was skipped. `Node` older than 20.19 means install Node 24.
