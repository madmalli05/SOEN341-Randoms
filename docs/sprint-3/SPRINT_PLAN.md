# Sprint 3 plan, integration and status (#97)

Owner: Tudor (#97). Status comes only from merged PRs and executed checks.

**Update, November 13, 2026:** PRs #98–#103 are merged to `main` (last merge `37b1cf4`). Before merging, an independent AI-assisted review found these defects, and each was fixed with a regression test:
- Timestamps were read in the server's local time zone.
- An expired posting couldn't be edited.
- Late AI and status-change replies could update the wrong view.
- Reminder text went stale after a deadline change.
- Two acceptance steps couldn't fail.
- Generated Prisma code had been committed.

Merged `main` passes 15 suites / 138 server tests, 10 suites / 69 client tests and both builds locally, and a browser smoke test of the combined navigation, jobs, analytics and notifications. GitHub CI passed on each merge, including `37b1cf4`. Teammates have not reviewed these PRs: Ahmad merged them, so owners should still review the merged code and raise follow-ups.

## Backlog: story → owner → work → evidence

| Issue | Owner | Feature | PR | Depends on | Acceptance tests | Status |
|---|---|---|---|---|---|---|
| #91 | Haroune | Posting lifecycle, deadlines, validation | #100 (merged) | Sprint 2 recruiter routes | AT-S3-91; `posting-lifecycle.test.ts` | Merged; owner review of merged code pending |
| #94 | Maliheh | Applicant filters, status counts, review details | #101 (merged) | #91 | AT-S3-94; `applicant-review.test.ts` | Merged; owner review of merged code pending |
| #93 | Soudabeh | In-app notifications and deadline reminders (US-11) | #102 (merged) | #91 deadlines, #94 status path | AT-S3-93, AT-US11-1 (#66), AT-US11-2 (#67) | Merged; owner review of merged code pending |
| #95 | David | CI deploy/drift checks, Sprint 3 acceptance suite and matrix | #103 (merged) | #91, #93, #94 | `acceptance-sprint3.test.ts`; `ACCEPTANCE_MATRIX.md` | Merged; new CI deploy/drift step passed on #103 |
| #92 | Ahmad | AI job-matching suggestions (Sprint 3 slice) | #98 | none | `match-suggestions.test.ts` (mocked provider) | Merged (#98); D-003 change still pending team decision |
| #96 | Amal | Job-seeker analytics (US-10) | #99 | none | `application-analytics.test.ts`, AT #64/#65 | Merged (#99) |
| #97 | Tudor | This plan, integration order, demo script | #104 | all | Demo script | This PR |

The full story-to-test map with PASS/NOT RUN per commit is in [ACCEPTANCE_MATRIX.md](ACCEPTANCE_MATRIX.md).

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
