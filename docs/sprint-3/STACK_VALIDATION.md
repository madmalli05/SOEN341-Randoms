# Executed checks: #91, #94, #93 stack

These three features are stacked branches: #94 builds on #91, and #93 builds on #94. This page records checks that were actually run on the top of the stack, so they cover all three together. It is author/AI-assisted execution (Claude Code, run from Ahmad's account), not independent QA or merged-main acceptance.

- **Tested commit:** `2e24b55` on `feature/issue-93-notifications`. Base `main` is `cf87131`.
- **Environment:** macOS, Node 24.21.0, npm 11.19.0, PostgreSQL 17 (Docker Compose), Vite 7.3.6.

## Automated

| Command | Result |
|---|---|
| `npm test` (server) | PASS: 12 suites / 97 tests (72 existing + 11 lifecycle + 5 applicant review + 9 notifications) |
| `npm test` (client) | PASS: 8 suites / 56 tests |
| `npm run build` | PASS: server `tsc`; client `tsc` + Vite build |
| `npm run db:deploy` on the dev database | Both new migrations applied |
| `npx prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma` | Empty migration (no drift) |

The same commands at each lower branch tip also passed: `#91` at `6999873` (83 server / 43 client) and `#94` at `aa715d9` (88 server / 47 client).

## Browser walkthrough (local `npm run dev`, seeded synthetic accounts)

| Step | Observed |
|---|---|
| Job seeker signs in after `npm run db:seed` | Notifications tab shows badge **1**; page lists "Application deadline tomorrow" for the QA internship. ![reminder](evidence/stack-seeker-deadline-reminder.jpg) |
| Job seeker applies to the QA internship with a cover letter | Their reminder disappears (already applied). |
| Recruiter signs in | Postings show "Apply by …" deadlines, the Closed posting, `1 applicant` and `Applied: 1`; Notifications badge **1**. ![postings](evidence/stack-recruiter-postings.jpg) |
| Recruiter opens applicants, changes status to Interview | Cover letter and exact resume version shown; counts change to `Interview: 1`; history lists Applied then Interview. ![review](evidence/stack-applicant-review.jpg) |
| Recruiter filters by Interview, then Offered | Interview shows the applicant; Offered shows "No applicants match these filters". |
| Recruiter opens Notifications | "New application: Synthetic Job Seeker applied to Quality Assurance Intern." ![recruiter notice](evidence/stack-recruiter-notification.jpg). **Open recruiter dashboard** navigates there and clears the badge. |
| Job seeker signs in again | "Interview invitation" with badge **1**. ![invitation](evidence/stack-seeker-interview-invitation.jpg) |

## NOT RUN

- Independent teammate review and testing.
- Accessibility audit with a screen reader.
- Mobile-width layout of the new panels.
- The recruiter's create-posting form in the browser (covered by component tests only).
- Anything on merged `main`.
