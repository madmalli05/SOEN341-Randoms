# #96 / US-10 analytics demo and acceptance checks

Follow [local setup](../lab-2/RUN_AND_DEMO.md) with PostgreSQL and synthetic accounts. Use an isolated development database; never truncate development data with the test runner. Server tests require a separate database ending `_test`. Do not place credentials or real resumes in evidence.

1. Sign in as synthetic candidate A and open **Analytics**. Expect loading followed by endpoint-driven totals, five labeled status counts, daily UTC timeline and history. Confirm job/company, submitted date, current status, and expandable status events.
2. Use candidate A's persisted fixtures containing all five statuses, UTC midnight/leap-day boundaries and at least 43 records for three history pages. Include another candidate B with distinct records. Totals and pages must include only A. Page changes must not change aggregate scope.
3. Select 30d and 90d: zero-filled daily buckets. Select 365d/all: monthly buckets. Check UTC labels and definitions in [contract](APPLICATION_ANALYTICS.md), including partial months and future exclusion.
4. Change range/current status: total, breakdown, timeline and history update together. Clear filters: all time/all statuses and page 1. Rapid changes must not allow an older response to replace the selected filters.
5. Sign in as empty candidate B: zero totals/all five zero counts, clear empty guidance. Other accounts' data must not appear. Recruiter accounts must have no candidate Analytics navigation; direct API request is 403. Logged-out API request is 401.
6. Inject a temporary analytics HTTP 503 using an external local validation proxy (not production application code). Check alert and Retry analytics recovery. Delay a request and change filters; verify loading and stale-response protection.
7. Inspect desktop and narrow/mobile widths: no document-level horizontal overflow, stacked panels, readable labels/counts, keyboard-focusable scrolling timeline, usable page controls and native status-history details. Verify existing Profile/Jobs/Apply/My applications navigation and logout/account changes remain usable.
8. Remove disposable records/files and stop temporary servers. Record tested SHA, environment, actual expected/observed results and screenshot paths/links. Screenshots prove visible states, not unseen interactions. Do not mark independent QA passed based on author/agent execution.

Commands: `npm run test --workspace client`; `npm run test --workspace server` (isolated test DB); `npm run build`; `git diff --check`. CI's existing Jest discovery includes the new suites. Full run results must be reported from actual execution, not copied from previous sprints.
