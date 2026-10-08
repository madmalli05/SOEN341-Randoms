# Sprint 2 API and integration contract (proposed)

This contract is a working proposal to prevent parallel branches from inventing incompatible interfaces. Haroune owns the database/auth wiring and should publish any necessary revision in the first foundation PR; all feature owners consume the agreed contract. Use JSON API under `/api`. Existing session cookie auth remains: authenticated user id and role come from the server session, never from a client-supplied owner id. All IDs are opaque strings. Dates are ISO-8601 UTC.

## Roles

- `job_seeker`: default role at public registration.
- `recruiter`: assigned only through a controlled seed/admin action for this local academic demo; public signup cannot choose the role.
- unauthenticated: only register/login/logout and public active-job listing/detail.

## Candidate profile and resume

- `GET/PUT /api/profile`: profile fields `fullName, headline, location, skills[]`; authenticated owner only. PUT validates and persists.
- `GET /api/resumes`: owned resume metadata and versions.
- `POST /api/resumes`: multipart `resume`, PDF/DOCX only, <=5 MiB; returns resume id + current version id.
- `POST /api/resumes/:id/versions`: replace by creating immutable version; failed upload leaves old current version intact.
- `GET /api/resumes/:id/versions/:versionId/content`: stream only to owner or a permitted recruiter viewing an application that references that version.
- `DELETE /api/resumes/:id`: owner only. Do not remove a version still referenced by submitted applications; use safe archival/retention behavior.

Metadata: `{id, originalName, mimeType, size, uploadedAt, currentVersionId}`. Application stores `resumeVersionId` so a later replacement cannot silently alter an already-submitted application.

## Job postings/search

- `GET /api/jobs?keyword=&location=&category=&page=&limit=`: active postings, optional combined case-insensitive search/filters, stable pagination.
- `GET /api/jobs/:id`: only active public posting; 404 for absent/closed.
- Fields: `id, title, companyName, location, category, description, status, createdAt, updatedAt`.
- Recruiter-owned create/edit/close: `POST /api/recruiter/jobs`, `PATCH /api/recruiter/jobs/:id`, ownership enforced on server.

## Applications/status

- `POST /api/jobs/:jobId/applications` with `{resumeId, resumeVersionId, coverLetter?}`: authenticated candidate, active job, owned resume version, idempotent duplicate prevention. 201 returns application id/status/submittedAt and confirmation.
- `GET /api/applications`: current candidate's applications only.
- `GET /api/applications/:id`: candidate owner or recruiter owner of the referenced posting.
- `PATCH /api/applications/:id/status` with `{status}`: only recruiter owning posting. Allowed values exactly `Applied | Under Review | Interview | Offered | Rejected`; initial status Applied. Persist append-only status history `[{status, changedAt, changedBy}]`.
- Recruiter starter: `GET /api/recruiter/jobs/:jobId/applications`, only posting owner; return applicant summary and submitted resume version reference/content authorized through same ownership check.

## Error behavior and integration

Use consistent JSON errors `{error: string, code?: string}`: 400 invalid data; 401 missing session; 403 role/ownership failure; 404 missing/closed/private object; 409 duplicate/invalid transition; 413 oversized upload. Do not disclose whether an unknown email exists during login. Tests use synthetic fixtures only. Feature modules should export routers/components; only Tudor changes shared client navigation/App shell. Don't edit Prisma schema outside Haroune's migration PR; request schema changes through issue comments and linked PR review.
