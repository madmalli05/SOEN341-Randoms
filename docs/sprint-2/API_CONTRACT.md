# Sprint 2 API and integration contract (proposed)

## Current delivery status — October 26, 2026

This section supersedes the dated October 25/22 snapshots below. Main `0e15d322f36973eb123affd106dcb2b40d21c159` includes merged planning #76, all owner feature PRs #77/#78/#79/#80/#81/#82/#83/#84/#85 and final QA #86. No conflict remains to resolve on merged #79/#76. Continue the existing open follow-up #87, update it with current main, and retain David's review request.

David's [final acceptance](ACCEPTANCE_RESULTS.md) records 72 server/39 client tests, both builds, nine browser passes and M7 partial; [Tudor's complementary run](INTEGRATED_VERIFICATION_2026-10-25.md) covers all five statuses and restart retention. David's Chrome PDF visual check resolves the team-wide PDF-view uncertainty, while Tudor's historical in-app viewer limitation remains accurately recorded. Current main's application source is unchanged from Tudor's tested `da0257ce`; authentication, server roles, layout and real owner exports are preserved.

All seven Sprint 2 AI Markdown/PDF pairs are present. David's contribution record is also merged. Actual hours: Tudor approximately 2 total earlier hours; David approximately 3–4 total. Other hours/availability remain unconfirmed; standalone Amal/Soudabeh contribution records were not located. Only Tudor's personal records are edited here. Full owner actions, board/manual steps and submission limitations: [DELIVERY_CHECKLIST](DELIVERY_CHECKLIST.md).

Issues #39/#40/#45 remain open; #41–44 are closed. #45 remains In Progress pending #87 review, records and submission. Twelve deferred specifications #58–59/#64–67/#70–75 remain open, future-sprint/NOT RUN, without milestone; the existing milestone is preserved. Project changes are user-confirmed historically, not independently read/edited here.

Tudor confirms the due date is Monday, October 26 (today). Exact Moodle/TA cutoff time and submission procedure remain unconfirmed. Discord minutes document asynchronous coordination, not a fabricated live meeting. Dependency advisories remain documented risks.


October 25 reconciliation: verified main `da0257ce7f8140f757646dad25e04675e8b0fcdb` includes PostgreSQL, application routes, merged recruiter CRUD/listing (#78), retained submitted-version recruiter access and restart checks (#84), and Jobs-to-Apply wiring (#85). These earlier blockers are resolved. The strict public registration schema accepts only job-seeker credentials; recruiter accounts use controlled seed. Current verification is linked in `INTEGRATED_VERIFICATION_2026-10-25.md`; this document does not imply all acceptance issues or team decisions are complete.

This contract is a working proposal to prevent parallel branches from inventing incompatible interfaces. Haroune owns the database/auth wiring and should publish any necessary revision in the first foundation PR; all feature owners consume the agreed contract. Use JSON API under `/api`. Existing session cookie auth remains: authenticated user id and role come from the server session, never from a client-supplied owner id. All IDs are opaque strings. Dates are ISO-8601 UTC.

## Roles

- `job_seeker`: default role at public registration.
- `recruiter`: assigned only through a controlled seed/admin action for this local academic demo; public signup cannot choose the role.
- unauthenticated: only register/login/logout and public active-job listing/detail.

## Candidate profile and resume

- `GET/PUT /api/profile`: profile fields `fullName, headline, location, skills[]`; authenticated owner only. PUT validates and persists.
- `GET /api/resumes`: array of owned, non-archived resume metadata and versions.
- `POST /api/resumes`: multipart `resume`, PDF/DOCX only, <=5 MiB; returns resume id + current version id.
- `POST /api/resumes/:id/versions`: replace by creating immutable version; failed upload leaves old current version intact.
- `GET /api/resumes/:id/versions/:versionId/content`: owner access requires an active library entry. The #39 follow-up permits a recruiter only when a submitted application for a posting they own references that exact version, including archived entries. This never grants access to unsubmitted replacements. `?view=1` renders PDFs inline; default and DOCX responses are attachments, private/no-store and nosniff.
- `DELETE /api/resumes/:id`: owner only. Do not remove a version still referenced by submitted applications; use safe archival/retention behavior.

Metadata: `{id, originalName, mimeType, size, uploadedAt, currentVersionId}`. Application stores `resumeVersionId` so a later replacement cannot silently alter an already-submitted application.

## Job postings/search

- `GET /api/jobs?keyword=&location=&category=&page=&limit=`: active postings, optional combined case-insensitive search/filters, stable pagination. Returns `{jobs, pagination: {page, limit, total, totalPages}}`.
- `GET /api/jobs/:id`: only active public posting; 404 for absent/closed.
- Public job fields follow `JobRepository` and the jobs UI types; shared database models also track ownership and timestamps.
- Pending #43 recruiter-owned create/edit/close: `POST /api/recruiter/jobs`, `PATCH /api/recruiter/jobs/:id`, ownership enforced on server.

## Applications/status

- `POST /api/jobs/:jobId/applications` with `{resumeId, resumeVersionId, coverLetter?}`: authenticated candidate, active job, owned resume version, duplicate prevention by candidate/job uniqueness. A duplicate returns 409 with the existing application ID; a successful 201 returns `id`, `status`, `submittedAt` and `confirmation`.
- `GET /api/applications`: current candidate's applications only.
- `GET /api/applications/:id`: candidate owner or recruiter owner of the referenced posting.
- `PATCH /api/applications/:id/status` with `{status}`: only recruiter owning posting. Allowed values exactly `Applied | Under Review | Interview | Offered | Rejected`; initial status Applied. Current implementation accepts the five values and rejects a repeated current status with 409; it does not define an additional transition graph. Persist append-only status history `[{status, changedAt, changedBy}]`.
- Pending #43 recruiter starter: `GET /api/recruiter/jobs/:jobId/applications`, only posting owner; return applicant summary and submitted resume version reference/content authorized through same ownership check.

## Error behavior and integration

Use consistent JSON errors `{error: string, code?: string}`: 400 invalid data; 401 missing session; 403 role/ownership failure; 404 missing/closed/private object; 409 duplicate/invalid transition; 413 oversized upload. Do not disclose whether an unknown email exists during login. Tests use synthetic fixtures only. Feature modules should export routers/components; only Tudor changes shared client navigation/App shell. Don't edit Prisma schema outside Haroune's migration PR; request schema changes through issue comments and linked PR review.
