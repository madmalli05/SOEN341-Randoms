# Sprint 3 demo script (#97)

All Sprint 3 feature PRs are merged, so run this on current `main` (see [SPRINT_PLAN.md](SPRINT_PLAN.md)). Every account and record is synthetic.

## Setup (about 5 minutes)

Same as `docs/lab-2/RUN_AND_DEMO.md`, plus the new migrations:

```sh
docker compose up -d --wait postgres postgres-test
npm ci
npm run db:generate
npm run db:deploy --workspace server
npm run db:seed
npm run dev
```

Open http://localhost:5173. Seeded accounts use password `Demo-password-123`:

- **Recruiter:** `recruiter@example.com` (CareerConnect Demo Labs)
- **Job seeker:** `jobseeker@example.com`

The seed sets deadlines relative to today. The QA internship closes **tomorrow**, and the job seeker has opted into its reminder. Add a skill to the job seeker's profile and upload any small synthetic PDF before the demo.

Optional AI: put a test `GEMINI_API_KEY` in `.env` (server only). Without one, step 4 shows the recoverable "not configured" message, which is a valid fallback.

## Flow

| # | Who | Do | Expect | Feature |
|---|---|---|---|---|
| 1 | Job seeker | Sign in and look at the nav | **Notifications** shows a badge of 1. Opening it shows "Application deadline tomorrow" for the QA internship. | #93 |
| 2 | Job seeker | Jobs: open the QA internship | "Apply by …" with the Montreal-time note, and **Reminder on: turn off** | #91, #93 |
| 3 | Job seeker | Apply with the synthetic resume and a short cover letter | Confirmation shows the application ID. The reminder disappears from Notifications because they applied. | Sprint 2 apply + #93 |
| 4 | Job seeker | Jobs: open Junior TypeScript Developer; choose the resume; tick consent; **Generate suggestions** | With a key: matched skills and requirements quoted from the job. Without one: a recoverable message, and Apply still works. | #92 |
| 5 | Job seeker | **Analytics** | Totals, the five status counts, a UTC timeline and history including the new application | #96 |
| 6 | Recruiter | Sign in | Postings show deadlines, Active/Closed state, applicant counts and `Applied: 1`. Notifications badge is 1. | #91, #94, #93 |
| 7 | Recruiter | Notifications → **Open recruiter dashboard** | "New application …" opens the dashboard and the badge clears | #93 |
| 8 | Recruiter | **View applicants** on the QA internship | Cover letter, exact resume version link and status history | #94 |
| 9 | Recruiter | Change status to **Interview**; filter by Interview, then by Offered | Counts update. Interview shows the applicant; Offered shows "No applicants match these filters" with Clear. | #94 |
| 10 | Recruiter | **Post a New Job** with yesterday's date as the deadline | The date picker does not allow past dates (the browser blocks submit). The server also rejects them, with a field error naming the deadline, if the browser check is bypassed. Then save with a future date. | #91 |
| 11 | Recruiter | Close the new posting; try **Delete** on the QA internship | Closed postings leave public search. Delete is refused because the posting has applicants; the dialog explains to close it instead. | #91 |
| 12 | Job seeker | Notifications | "Interview invitation" from CareerConnect Demo Labs; Open goes to My applications showing Interview | #93, #94 |

## Fallbacks

- **No AI key or provider outage:** step 4 still shows a recoverable message; nothing else depends on it.
- **The reminder no longer appears** (for example, the seed is more than a day old): rerun `npm run db:seed` to reset deadlines relative to today.
- **Database not reachable:** see "If startup fails" in `docs/lab-2/RUN_AND_DEMO.md`.
- **Mobile layout:** not part of the scripted demo. Analytics was checked at 375px (#99); the new recruiter and notification panels were not.

## Evidence

Steps 1–3 and 6–9, 12 were executed on the #91/#94/#93 stack (screenshots in `docs/sprint-3/STACK_VALIDATION.md` on #102). Step 4 without a key was executed on #98. Step 5 was executed on #99. Steps 10–11 are covered by automated tests only. Rerun the full script on merged `main` before the demo and record the commit.
