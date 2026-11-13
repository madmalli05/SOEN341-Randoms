# Recruiter posting lifecycle (#91)

Owner: Haroune (#91). Builds on the Sprint 2 recruiter routes (#40, #43) without changing the public job-search contract except to hide postings whose deadline has passed.

## Status model

The existing `JobStatus` enum is unchanged: `active` or `closed`. Sprint 3 adds an application **deadline**.

| State | Public search/detail | New applications | Owner dashboard | Existing applications |
|---|---|---|---|---|
| active, deadline today or later (or no deadline) | shown | accepted | shown, `acceptingApplications: true` | kept |
| active, deadline passed | hidden | rejected (404) | shown with **Deadline passed** | kept |
| closed | hidden | rejected (404) | shown as Closed | kept |

- **Close** (`PATCH {status:"closed"}`) is the archive action. It never deletes anything.
- **Reopen** (`PATCH {status:"active"}`) is refused with `409 {code:"deadline_passed"}` if the deadline has passed, unless the same request sets a new deadline.
- **Delete** is only possible when the posting has no applications; otherwise `409` asks the recruiter to close it instead.

## Deadline and time zone

`deadline` is a calendar date (`YYYY-MM-DD`) meaning the **last day to apply, Montreal time** (`America/Toronto` zone, including daylight saving). A posting with deadline 2026-11-20 accepts applications until 2026-11-21 00:00 local time (05:00 UTC in winter, 04:00 UTC in summer).

- Create: required, from today (Montreal) to 366 days ahead.
- Edit: optional; a new value must be in the same range. An unchanged past deadline may be resubmitted, so other fields of an expired posting can still be edited.
- Postings created before this migration have no deadline and stay open as before.
- The date is stored as PostgreSQL `DATE` and formatted in SQL, so the server's own time zone never shifts it.

## API contract

All routes require a recruiter session; job seekers get 403, other recruiters get 404 with no posting data.

| Method and path | Body | Success | Errors |
|---|---|---|---|
| `GET /api/recruiter/jobs` | none | 200 owned postings with `deadline`, `acceptingApplications`, `applicantCount` | 401, 403 |
| `POST /api/recruiter/jobs` | `title, description, location, category, workplaceType, deadline` | 201 posting | 400 `{error, fields}` naming every invalid field |
| `PATCH /api/recruiter/jobs/:id` | any subset of the above plus `status` | 200 posting | 400 `{error, fields}`, 404, 409 `deadline_passed` |
| `DELETE /api/recruiter/jobs/:id` | none | 204 | 404, 409 has applications |

Public `GET /api/jobs` and `GET /api/jobs/:id` add `deadline` (when set) and `acceptingApplications` to each job. Filters and pagination are unchanged.

Validation response example:

```json
{ "error": "Title must be 2–120 characters. Deadline must be a valid date (YYYY-MM-DD) from today up to one year ahead, Montreal time.",
  "fields": { "title": "Title must be 2–120 characters.", "deadline": "Deadline must be a valid date (YYYY-MM-DD) from today up to one year ahead, Montreal time." } }
```

## Migration impact

`20261113000000_job_application_deadline` adds a nullable `Job.deadline DATE` column and an index on `(status, deadline)`. It is additive: no existing row or API field changes. Apply it with `npm run db:deploy --workspace server`; the test-database script now applies every migration folder in order. The seed gives demo jobs deadlines relative to the day it runs (the QA internship closes tomorrow, which is useful for the #93 reminder demo).

## Coordination notes

- Applicant review (#94, Maliheh) reads `acceptingApplications` and `deadline` from `GET /api/recruiter/jobs`.
- Deadline reminders (#93, Soudabeh) use the same `deadline` and Montreal-time rule.
- The AI matching endpoint (#92) and apply flow use `findActive`, so they also stop at the deadline.

## Tests

`server/test/posting-lifecycle.test.ts` (11 tests): validation with every field named, owner-only edits (404/403 without leaks), close/reopen with application preservation and apply rejection, delete conflict, Montreal deadline boundary including the 2026-03-08 daylight-saving change, reopen-after-deadline rule, legacy postings without a deadline, persistence across an app restart, and a generic 500 when the database is unreachable. UI coverage is in `RecruiterDashboard.test.tsx`.
