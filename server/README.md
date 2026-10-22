# Server API notes

Recruiter routes require an authenticated account with the server-side `recruiter` role. During registration, users may choose recruiter or job seeker. Existing accounts can be granted recruiter access through the local seed command, run from the repository root:

```sh
npm run seed:recruiter --workspace server -- recruiter@example.com "Example Company"
```

Recruiter accounts require a company name. It is stored with the account and applied automatically to every posting; it cannot be overridden per posting. Recruiter accounts are directed to the recruiter dashboard and cannot access `/api/profile` or the job-seeker resume library. Job seekers retain the profile/resume workflow.

The recruiter starter exposes `GET/POST /api/recruiter/jobs`, `PATCH /api/recruiter/jobs/:jobId`, and owner-only `GET /api/recruiter/jobs/:jobId/applications`. Public `GET /api/jobs` lists active postings and accepts optional `keyword`, `location`, and `category` filters. Job seekers submit to `POST /api/jobs/:jobId/applications` with an owned `resumeId` and `resumeVersionId`; duplicate submissions and closed/missing postings are rejected. Candidates can list their own records at `GET /api/applications`. `GET /api/applications/:applicationId` is limited to its candidate and the posting's recruiter. Only the posting's recruiter can update its status through `PATCH /api/applications/:applicationId/status`.

Resume upload creates an opaque immutable version reference. The candidate can retrieve their own file; the recruiter that owns a posting can retrieve a version only when that version was submitted with an application to that posting, using `GET /api/resumes/:id/versions/:versionId/content`. Other users receive 404. Submitted resume records cannot be deleted.

This is an in-memory starter: accounts are persisted locally, but postings, profiles, resume bytes, and applications reset when the server restarts. The API and tests exercise the full submission-to-recruiter-review path; durable database storage and the integrated candidate-facing jobs/application UI remain follow-up work.
