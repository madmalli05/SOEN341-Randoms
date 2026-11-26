# Sprint 4 demo script

Owner: Tudor (#116). This script is for the Sprint 4 evaluation. It builds on `docs/sprint-3/DEMO_SCRIPT.md`, which stays as the Sprint 3 record. Steps marked **NOT RUN** have not been executed in a browser on the commit being demonstrated. Run this script on the current `main` before presenting, and record the commit you ran it on.

Every account and record is synthetic. The AI steps need a server-side `GEMINI_API_KEY` in `.env`; without one, the messages shown in the "Without a key" steps are the expected behaviour.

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
   npm run dev
   ```

   Record the `npm test` counts and the commit. Do not present the demo if either command fails.

3. Accounts (password `Demo-password-123`):
   - Job seeker: `jobseeker@example.com`
   - Recruiter: `recruiter@example.com` (company: CareerConnect Demo Labs)

4. On the job seeker's Profile page, add at least two skills that appear in the QA internship or Junior TypeScript Developer job descriptions. Upload `server/test/fixtures/synthetic-resume.pdf`, which is a fictional resume.

5. Open the recruiter account in a private window so you can switch roles.

## Part 1: Carried over from Sprint 3 (reference)

Run the Sprint 3 flow in `docs/sprint-3/DEMO_SCRIPT.md`, steps 1 to 3 (job seeker: notifications, deadline and reminder, apply), then steps 6 to 12 (recruiter and job seeker: postings, notifications, applicant review, status and filters, posting validation, close and delete, interview invitation). The behaviour is unchanged for Sprint 4.

## Part 2: AI job matching uses the selected resume (Sprint 4, #108, PR #109)

Sign in as the job seeker. Open Jobs and choose **Junior TypeScript Developer**, or any active job.

| # | Action | Expect |
|---|---|---|
| A1 | In "Optional AI match suggestions", choose a resume. | A **Text that will be sent** panel loads. It shows the job title, category and description; your saved skills; and your resume text with personal details removed. A summary such as "removed 1 emails, 1 names" appears. |
| A2 | Look at the consent checkbox before ticking it. | It is disabled until the preview has loaded. |
| A3 | Tick **Send the text shown above for an AI suggestion**, then click **Generate suggestions**. | **Possible matches** lists each skill with the job requirement it matches and a quote from your resume ("your resume says …"). **Requirements to review** lists gaps. **Limitations** lists three fixed statements. The notice says the uploaded file itself was not sent. |
| A4 | Point out that every quote can be found in the preview text and in the job description. | This is the validation rule: the server rejects any reply that quotes text not in the inputs. |
| A5 | **Changed-data check (409).** Select a resume to load the preview, then in another tab remove one of your saved skills on the Profile page. Return to the job, tick consent and click **Generate suggestions**. | An error says the resume or saved skills changed since your preview. No suggestions are returned. Choose the resume again to reload the preview, then tick consent and generate. |
| A6 | **Without a key.** With no `GEMINI_API_KEY`, click **Generate suggestions** after consenting. | "AI suggestions are not configured yet. You can still search and apply." Applying to the job still works. |

Do not generate more than five suggestions in one hour during the demo. The limit is per user, so a sixth request shows a rate-limit message.

Status of this part: **NOT RUN** in a browser for this script. Automated tests cover the server (`test/match-suggestions.test.ts`, 28 tests) and the client (`client/src/features/jobs/MatchSuggestions.test.tsx`, 4 tests).

## Part 3: AI resume feedback (US-13, #13)

Sign in as the job seeker. On the Profile page, open the resume feedback section and follow `docs/sprint-3/AI_RESUME_FEEDBACK.md`. Show the preview of the redacted text and the consent checkbox, then request feedback. With no key, the "not configured" message is the expected result.

Status: **NOT RUN** in a browser for this script; covered by the automated tests in `server/test/resume-feedback.test.ts` and `client/src/features/profile/ResumeFeedback.test.tsx`.

## Part 4: Recruiter profile (Haroune, #110, PR #111)

The recruiter profile is available through the API. The client form is not built yet, so this part is an API check, not a UI walkthrough. Say so when presenting.

```sh
curl -s -c "$HOME/cc-recruiter.cookies" -H 'Content-Type: application/json' \
  -d '{"email":"recruiter@example.com","password":"Demo-password-123"}' \
  http://localhost:3001/api/auth/login
```

```sh
curl -s -b "$HOME/cc-recruiter.cookies" http://localhost:3001/api/recruiter/profile
```

Expect a JSON object with `fullName`, `headline`, `location` and `companyName`. The company name comes from the server account, so it cannot be changed from this endpoint. Then try the job seeker profile endpoint with the recruiter cookie; it returns 403.

Status: **NOT RUN** for this script; covered by `server/test/recruiter-profile.test.ts` (7 tests).

## Part 5: Notifications and analytics (carried over, with the Sprint 4 check)

- Notifications (Sprint 3 steps 1 and 7): badge, reminder, open the recruiter dashboard.
- Analytics (Sprint 3 step 5): totals, the five status counts (Applied, Under Review, Interview, Offered, Rejected), the timeline and history.
- Status rollback (Soudabeh, #112, PR #113): this is covered by a server test only. Do not demonstrate it in the browser. It checks that a status change is not saved when its candidate notice cannot be written.

## What to say about limits

- **Recruiter profile form:** not built in the client. Only the API is in place.
- **Archive:** postings have only `active` and `closed` states. Closing is the archive action; the brief's word "archive" is not a separate state.
- **AI job matching:** the resume-based version was a substantial change to a team-proposed feature. The TA approval the brief requires for this has not been recorded, and the D-003 team decision is still open.
- **Reviews:** the Sprint 4 PRs were merged without the independent teammate reviews the brief requires.
- **Static analysis:** ESLint is in the repository (#115) with findings tracked in #114. It is not yet run in CI.

## Evidence to record

- Commit hash and `npm test` and `npm run build` results.
- Screenshots of each step marked as expected, kept outside the repository unless the team agrees to commit them.
- The CI run link for the commit.
