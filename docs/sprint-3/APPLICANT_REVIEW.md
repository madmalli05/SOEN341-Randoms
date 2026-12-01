# Recruiter dashboard and applicant review (#94)

Owner: Maliheh (#94). Extends the Sprint 2 recruiter workflow (#43) on the existing server contracts. Builds on the posting lifecycle from #91 (Haroune) and keeps the Sprint 2 status service (#42) as the single place that changes status.

## What the recruiter sees

- **Postings:** only their own, with lifecycle state (Active, Closed, Deadline passed), the deadline, the total applicant count and a count per current status.
- **Applicants for a posting:** name, location, the exact submitted resume version (immutable link), cover letter when one was sent, current status, submission date and the full status history in chronological order.
- **Filters:** current status and a submitted-date range. They combine, and "Clear filters" restores the full list. Dates are Montreal calendar days, the same rule as posting deadlines.
- **States:** loading, error with Retry, "no candidates yet" (with Copy Job Link), and "no applicants match these filters" (with Clear filters).

## API contract

| Method and path | Notes |
|---|---|
| `GET /api/recruiter/jobs` | Adds `statusCounts: { Applied, "Under Review", Interview, Offered, Rejected }` to each posting. `applicantCount` is their sum. One grouped query replaces the previous per-posting query. |
| `GET /api/recruiter/jobs/:id/applications?status=&from=&to=` | Optional filters: `status` is one of the five statuses; `from`/`to` are inclusive `YYYY-MM-DD` dates in Montreal time, with `from` on or before `to`. Unknown parameters or invalid values return 400. Each applicant now includes `coverLetter` when present. |
| `PATCH /api/applications/:id/status` | Unchanged (#42). Exactly `Applied`, `Under Review`, `Interview`, `Offered`, `Rejected`; anything else is 400, the same status again is 409, the candidate is 403, any other account is 404. Each change appends a history event; nothing is overwritten. |

Authorization is unchanged and covered again by tests: unrelated recruiters and other job seekers get 404 for applicant lists, application details and submitted resume files; the candidate gets 403 for recruiter-only actions.

In the brief, "archive" means closing a posting: closed postings leave public search while their applications and history remain available to the owning recruiter.

No migration. Status changes still go through `ApplicationTracking.updateStatus`, so in-app notifications (#93, Soudabeh) can hook into that single path.

## Tests

- Server: `server/test/applicant-review.test.ts`. Covers ownership-scoped counts, combined filters including a submission at 23:30 Montreal time on a date boundary, invalid filters, cover letter and exact resume version after the candidate replaces the file, the five statuses only, append-only chronological history that survives an app restart, and authorization for candidates, unrelated recruiters and strangers.
- Client: `RecruiterDashboard.test.tsx`. Covers per-status counts, combined filters with the filtered empty state and Clear, ignoring a stale response after the filter changes, the cover letter, and an applicant leaving a status-filtered list after a status change.

## Manual browser walkthrough

1. Sign in as the seeded recruiter. Create a posting, or open one of the seeded postings.
2. As the seeded job seeker, apply with a cover letter.
3. As the recruiter, open **View applicants**. Check the resume link, the cover letter and the status history.
4. Change the status to Interview. Check the posting's status counts, then filter by Interview and by today's date.
5. Refresh the page and confirm the status and history are still there.
