# Sprint 3 plan, integration and status (#97)

Owner: Tudor (#97). Snapshot: November 13, 2026, base `main` `cf87131`. Status comes only from PRs and executed checks. **Nothing in Sprint 3 is merged yet, so no story is Done.**

## Backlog: story → owner → work → evidence

| Issue | Owner | Feature | PR | Depends on | Acceptance tests | Status |
|---|---|---|---|---|---|---|
| #91 | Haroune | Posting lifecycle, deadlines, validation | #100 (draft) | Sprint 2 recruiter routes | AT-S3-91; `posting-lifecycle.test.ts` | Implemented; tests pass locally; awaiting owner review |
| #94 | Maliheh | Applicant filters, status counts, review details | #101 (draft, on #100) | #91 | AT-S3-94; `applicant-review.test.ts` | Implemented; tests pass locally; awaiting owner review |
| #93 | Soudabeh | In-app notifications and deadline reminders (US-11) | #102 (draft, on #101) | #91 deadlines, #94 status path | AT-S3-93, AT-US11-1 (#66), AT-US11-2 (#67) | Implemented; tests and browser pass locally; awaiting owner review |
| #95 | David | CI deploy/drift checks, Sprint 3 acceptance suite and matrix | #103 (draft, on #102) | #91, #93, #94 | `acceptance-sprint3.test.ts`; `ACCEPTANCE_MATRIX.md` | Implemented; local pass; first GitHub run on #103 |
| #92 | Ahmad | AI job-matching suggestions (Sprint 3 slice) | #98 | none | `match-suggestions.test.ts` (mocked provider) | CI passing on `6e84abd`; review requested from Maliheh; D-003 change pending team decision |
| #96 | Amal | Job-seeker analytics (US-10) | #99 | none | `application-analytics.test.ts`, AT #64/#65 | CI passing on `384eb3a`; reviews requested from Maliheh, Soudabeh and Tudor |
| #97 | Tudor | This plan, integration order, demo script | this PR | all | Demo script below | Draft |

The full story-to-test map with PASS/NOT RUN per commit is in [ACCEPTANCE_MATRIX.md](https://github.com/madmalli05/SOEN341-Randoms/blob/test/issue-95-sprint3-ci-acceptance/docs/sprint-3/ACCEPTANCE_MATRIX.md) on #103.

## Board (project "SOEN 341 - CareerConnect")

On November 13 all seven Sprint 3 cards (#91–#97) were still in **Todo** with no linked PRs, because the PRs use "Refs", not "Closes". Moving a card should follow evidence:

- **In Progress:** the issue has an open PR. Today that is all seven.
- **Done:** the PR is merged and its acceptance cases have been rerun on merged `main`.

## Merge order

1. **#98 (AI matching)** and **#99 (analytics)**. Both are independent of the stack and each other.
2. **#100 → #101 → #102 → #103**, in that order. After each merge, GitHub retargets the next PR to `main`.
3. **This PR (#97)** last, after updating the table above with the merge commits.

## Conflicts found by a trial merge

A local throwaway branch merged the stack (#103), #98 and #99 onto `main` (not pushed). Every conflict was additive, and once resolved the combined code passed **15 suites / 134 server tests, 10 suites / 66 client tests and both builds**.

| File | Between | Resolution |
|---|---|---|
| `server/src/app.ts` (`AppOptions`) | #100 `now` and #98 `matchSuggestions` | Keep both fields |
| `client/src/features/jobs/JobsPage.tsx`, `jobs.css` | #102 reminder toggle and #98 AI panel | Keep both blocks; merge the imports |
| `client/src/App.tsx` (`Page`, `labels`, `allowed`) | #102 Notifications and #99 Analytics | Job seekers: profile, jobs, applications, analytics, notifications. Recruiters: recruiter, notifications |
| `client/src/Navigation.test.tsx` | #102 and #99 both add tests at the end | Keep both tests; make sure the closing `});` between them survives |

#102 already includes a fixture fix so its job-page test still passes once #98's panel requests `/api/resumes`.

## Shared contracts to keep stable

- **`deadline` and `acceptingApplications` on jobs (#91).** Read by #94 and #93. `findActive` hides past-deadline jobs for apply (#42) and AI matching (#92).
- **`ApplicationTracking.updateStatus` (#42).** The only status-change path. #93 writes candidate notifications inside its transaction.
- **App shell `FeaturePages`.** New pages are lazy entries: `analytics` (#99) and `notifications` (#102).
- **Montreal calendar days.** Deadlines, applicant date filters and reminders all use `America/Toronto`. Analytics (#99) uses UTC buckets, which is documented in its contract. The difference is intentional, but the demo should mention it.

## Records still owed by people, not code

- **Meeting minutes for Sprint 3.** None are in `docs/meetings/` yet. Tudor should add them from the actual meetings or Discord threads, using `MEETING_MINUTES_TEMPLATE.md`. None are written here, because inventing a meeting would be a false record.
- **Contribution and AI logs.** Each member writes their own Sprint 3 log from their real work and review. Ahmad's and Amal's exist on #98 and #99.
- **The D-003 decision** (AI resume feedback vs. AI job matching) needs a team decision before the Sprint 4 AI requirement is planned.
