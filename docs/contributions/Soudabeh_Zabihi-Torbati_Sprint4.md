# Soudabeh Zabihi-Torbati · Sprint 4 contribution record

**Status:** draft prepared from GitHub history; Soudabeh to confirm, correct and add her hours before this is merged.

**Role:** Application lifecycle and notification guarantees (wave 1 package)
**GitHub:** `soudabehzt`
**Issue:** #112
**Pull requests:** #124 (into `integration/sprint4`, merged 27 November 2026, `20716e9`, then to `main` with #129); #140 (AI log, merged to `main` 3 December 2026)

All references below can be checked in the repository.

## Time spent

**To be supplied by Soudabeh** (her own estimate). Not recorded in the repository and not estimated here.

## Work completed

| Date | Contribution | Evidence | Validation / status |
|---|---|---|---|
| 2026-11-27 | Wrote the Sprint 4 notification contract: events and notifications, shared transactions, the five statuses, time limits | [`docs/sprint-3/NOTIFICATIONS.md`](../sprint-3/NOTIFICATIONS.md), "Sprint 4 contract" section (+29 lines); PR #124 | Merged; CI passed on PR #124 |
| 2026-11-27 | Added a test for a case not yet covered: one account's "mark all read" does not change another account's notices | [`server/test/notifications.test.ts`](../../server/test/notifications.test.ts), "leaves other accounts' notices unread when one account marks all read" (+9 lines) | Merged; no existing test changed; no application code changed |
| 2026-11-27 | Mapped every item of the brief (apply and confirmation, duplicate, closed and expired postings, history after restart, five statuses, notifications, reminders, read and dismissal, duplicates, ownership, time zones) to a named test | PR #124 description, "Brief to test map" | 15 brief items, each mapped to an existing or new test |
| 2026-12-03 | Sprint 4 AI log, Markdown and PDF (added after the Sprint 4 deadline, as the log states) | [`AI_Log/Soudabeh_Zabihi-Torbati/Sprint_4_AI_Log.md`](../../AI_Log/Soudabeh_Zabihi-Torbati/Sprint_4_AI_Log.md) and `.pdf`; PR #140 | Merged; CI passed |

## Reviews

None recorded in Sprint 4. Merged PR #141 on 3 December 2026.

## Limitations and open items

- The AI log was added after the Sprint 4 deadline.
- AI assistance was used; see the AI log.
