# Sprint 4 demo script

Owner: Tudor (#116). This script describes the integrated Sprint 4 state. Run it on the final `main` commit before presenting and record that commit. Every browser step below remains **NOT RUN** in this documentation session.

Use synthetic accounts and data only. AI steps require a server-side `GEMINI_API_KEY`; do not put the key in client code or tests.

## Before the demo

1. Check out `main` and record the commit:

   ```sh
   git checkout main && git pull --ff-only && git log --oneline -1
   ```

2. Start PostgreSQL and install, migrate and seed, following `docs/lab-2/RUN_AND_DEMO.md` (Docker) or the Homebrew steps in the Sprint 3 demo guide:

   ```sh
   docker compose up -d --wait postgres postgres-test
   npm ci
   npm run db:generate
   npm run db:deploy --workspace server
   npm run db:seed
   npm test
   npm run build
   npm run lint
   npm run dev
   ```

   Record exact test counts, build result, lint output and commit from your own run. Do not present the demo if tests or build fail. This documentation session could not run these commands: its local shell could not resolve `github.com`. Merged PR #127 reports `npm run lint`: 0 errors and 0 warnings, with a Node notice concerning `eslint.config.js`; this is prior PR evidence, not a run for the commit you will present.

3. Accounts (password `Demo-password-123`):
   - Job seeker: `jobseeker@example.com`
   - Recruiter: `recruiter@example.com` (CareerConnect Demo Labs)

   After `npm run db:seed`, the recruiter has a profile with the seeded values. The seed fix is in merged PR #125.

4. On the job seeker's Profile page, add at least two skills from the QA internship or Junior TypeScript Developer descriptions. Upload `server/test/fixtures/synthetic-resume.pdf`, a fictional resume. If the seeded `synthetic-resume.pdf` cannot be read, replace it with this fixture before either AI section.

5. Open the recruiter account in a private window so you can switch roles.

**Setup and account/profile browser walkthrough: NOT RUN.**

## Part 1: Carried over from Sprint 3

Run `docs/sprint-3/DEMO_SCRIPT.md`, steps 1–3 (job seeker: notifications, deadline and reminder, apply), then steps 6–12 (recruiter and job seeker: postings, notifications, applicant review, status and filters, posting validation, close and delete, interview invitation).

**Browser walkthrough: NOT RUN.**

## Part 2: AI job matching uses the selected resume (story #108, merged PR #121)

Sign in as the job seeker. Open Jobs and choose **Junior TypeScript Developer**, or another active job.

| # | Action | Expect |
|---|---|---|
| A1 | In “Optional AI match suggestions,” choose a resume. | A **Text that will be sent** panel shows the job details, saved skills and redacted resume text. |
| A2 | Inspect the consent checkbox before ticking it. | It is disabled until the preview loads. |
| A3 | Tick **Send the text shown above for an AI suggestion**, then choose **Generate suggestions**. | **Possible matches** links skills to requirements and resume evidence. **Requirements to review** lists gaps. The result includes limitations and notes that the uploaded file itself was not sent. |
| A4 | Check the quoted evidence against the preview, and the requirement against the job description. | The server validates generated text against the supplied inputs. |
| A5 | Load a preview, then in another tab remove a saved skill. Return and generate. | The changed-data check returns 409 and no suggestions. Reload the preview before retrying. |
| A6 | Without a key, consent and generate. | The page says AI suggestions are not configured; search and Apply remain available. |

Do not make more than five provider requests per user in one hour.

**AI matching browser walkthrough: NOT RUN.** Merged PR #121 reports 31 server tests in `server/test/match-suggestions.test.ts` and 5 client tests in `client/src/features/jobs/MatchSuggestions.test.tsx`; automated tests use a mocked provider.

## Part 3: AI resume feedback

Sign in as the job seeker. On Profile, open the resume feedback section and follow `docs/sprint-3/AI_RESUME_FEEDBACK.md`. Inspect the redacted preview and consent, then request feedback. Without a key, expect a recoverable not-configured message.

**Resume feedback browser walkthrough: NOT RUN.** Automated coverage is in `server/test/resume-feedback.test.ts` and `client/src/features/profile/ResumeFeedback.test.tsx`.

## Part 4: Recruiter profile form (Haroune assignment; implemented by Ahmad, PR #125)

Sign in as `recruiter@example.com`, open **Recruiter profile**, and verify the seeded full name, headline, location and company. Edit the full name, headline and location, save, and confirm the success state. Refresh or sign out and back in to check persistence. Confirm the company name is displayed read-only. Try invalid values and confirm validation feedback preserves the entered values. The recruiter profile link should not appear for a job seeker.

**Recruiter profile form browser walkthrough: NOT RUN.** Automated client coverage added in #125: 5 tests in `RecruiterProfile.test.tsx` and 2 navigation tests in `Navigation.test.tsx`; server API coverage is in `server/test/recruiter-profile.test.ts`.

## Part 5: Notifications, analytics and recruiter dashboard

- Notifications: show the badge, reminder and recruiter dashboard (Sprint 3 steps 1 and 7).
- Analytics: show totals, five status counts (Applied, Under Review, Interview, Offered, Rejected), timeline and history (Sprint 3 step 5).
- Recruiter: show posting and applicant filters, status update, and applicant review.
- Status rollback on failed notice delivery is covered by a server test only; do not claim a browser demonstration.

**Browser walkthroughs: NOT RUN.** David's PR #127 reports a hand check of the recruiter dashboard only; it is not a walkthrough by this author.

## What to say about limits and status

- **Archive:** postings have `active` and `closed` states. Closing acts as archive; it is not a separate state.
- **AI job matching:** resume-based matching is a substantial change to a team-proposed feature. TA approval is required before merge to `main`; approval has not been recorded.
- **Reviews:** the independent peer reviews required by the brief remain open, including a peer review of Ahmad's AI PR #121.
- **Lint:** the required current-session run is **NOT RUN** here. PR #127 reports `npm run lint` at 0 errors / 0 warnings and a Node notice for `eslint.config.js`. Re-run it for the commit demonstrated.
- **Open work:** issue #114, browser walkthroughs, and Sprint 4 meeting minutes remain open. The project board/milestone requires project access.

## Evidence to record during the actual demo

- Commit hash, exact `npm test` suite and test counts, `npm run build` result, and full `npm run lint` result.
- Screenshots of steps actually demonstrated, stored outside the repository unless the team agrees to commit them.
- Link to the CI run for the commit.
