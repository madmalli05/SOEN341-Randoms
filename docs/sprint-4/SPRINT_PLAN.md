# Sprint 4 plan and traceability (#116)

Owner: Tudor. Status comes only from merged PRs and executed checks. "Verified" means a command or test was run on the commit named. Nothing here is marked complete without evidence.

Snapshot: 26 November 2026, `main` at `1f5e9d9`. Work packages are on feature branches, one per owner, each with its own issue and PR.

## Work packages

| Package (owner) | Issue | PR | Acceptance coverage | Status |
|---|---|---|---|---|
| AI features and privacy (Ahmad) | #108 | #109 | Resume feedback: `resume-feedback.test.ts` and `ResumeFeedback.test.tsx` (existing). Job matching with resume: `match-suggestions.test.ts` (28 tests) and `MatchSuggestions.test.tsx` (4 tests), added in #109. | Open PR; CI pending at time of writing. Browser walkthrough, teammate review and AI log not done. |
| Accounts, profiles and resume integrity (Haroune) | #110 | #111 | Recruiter profile: `recruiter-profile.test.ts` (7 tests, added in #111). Existing: `auth.test.ts`, `profile-resume.test.ts`, `applications.test.ts` (resume isolation and immutable versions). | Open PR. Client recruiter profile form not done. |
| Applications and notifications (Soudabeh) | #112 | #113 | Existing: `applications.test.ts`, `notifications.test.ts` (confirmation, duplicates, history after restart, recipients, read and dismissal, Montreal-time reminders, UTC times). Added in #113: rollback of a status change when its candidate notice cannot be written. | Open PR. Cross-team contract review with Maliheh and Amal not done. |
| Recruiter dashboard and applicant review (Maliheh) | none | none | Existing: `recruiter.test.ts`, `posting-lifecycle.test.ts`, `applicant-review.test.ts` (per-status counts, filters, exact resume version through `/content`, unrelated recruiter denied). Posting status is `active` or `closed`; closing is the archive action. | No code change needed for the automated cases. Browser walkthrough and review of the AI PR (#109) are human tasks. |
| Job search and analytics (Amal) | none | none | Existing: `jobs.test.ts`, `application-analytics.test.ts`, `AnalyticsPage.test.tsx`. Coverage not re-checked against each acceptance case in this plan. | No code change made. Browser walkthrough with screenshots is a human task. |
| CI and static analysis (David) | #114 (findings) | #115 (draft) | ESLint added in #115. Lint reports 35 findings, so no CI lint step is added yet. | Draft. Blocked until findings are fixed (#114) or the team decides how to treat the CommonJS scripts. |
| Plan and traceability (Tudor) | #116 | this PR | This document. | Done when this PR is merged. |

## Human-only items

These need people, not code. Nothing below is claimed as done.

- Independent GitHub reviews from a teammate on every Sprint 4 feature PR (#109, #111, #113).
- Browser walkthroughs with synthetic accounts and screenshots for the AI features, the recruiter flow, and job search and analytics.
- Each member's Sprint 4 contribution record and AI log, written by that member, and an exported AI-log PDF in their own `AI_Log` directory.
- The Sprint 4 meeting minutes, based on actual meetings or clearly labelled reconstructions. The simulated Sprint 3 minutes PDF on `main` (`docs/meetings/`) is a labelled course exercise and is not a record of real meetings.
- The project board and the Sprint 4 milestone, which need a maintainer with project access.

## Known gaps

- The client recruiter profile form (Haroune) is not built; the API is.
- The React Hooks findings in client pages (#114) are open.
- The lint tooling (#115) is not green, so there is no CI static-analysis gate yet.
- The CI result on each Sprint 4 PR is recorded on the PR itself, not in this document.
