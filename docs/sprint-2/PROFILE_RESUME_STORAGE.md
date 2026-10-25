# Profile and resume storage

## Current architecture

PR #77 implemented profile/resume management; #80 fixed the action layout; #81 connected `createUserStore` metadata to PostgreSQL; #83 added application submission and tracking. This document replaces the obsolete interim JSON-adapter description.

PostgreSQL stores profiles, resume ownership, immutable version metadata, the current-version pointer, archival timestamps and application references. Prisma owns the shared schema/migrations; the existing repositories use `pg`. Resume bytes remain private filesystem files. No schema or authentication rewrite is needed for #39.

`CAREERCONNECT_DATA_DIR` is the storage root. Byte paths are `resume-files/<ownerId>/<resumeId>/<versionId>.blob` beneath it. Generated IDs determine paths; supplied filenames are sanitized metadata. The default without this variable is `data/resume-files` relative to the server process. `npm run dev` starts that process in `server/`, so the default resolves to `<repo>/server/data/resume-files`. Relative configured values also resolve from the server's working directory: the existing example value `server/data` therefore resolves to `<repo>/server/server/data/resume-files` under that command. Prefer an absolute configured path to avoid ambiguity when changing launch commands. Keep an existing storage path consistent; changing it does not move existing bytes.

Directories/files use owner-only modes where supported. Writes go through a temporary file and rename. PostgreSQL transactions preserve metadata consistency, and failed transactions remove newly stored version files. Back up both the database and file directory together. Neither belongs in source control. See `server/README.md` for the non-destructive legacy import.

## API and authorization

- `GET/PUT /api/profile` reads/updates the authenticated account's profile. Validation failure preserves prior values.
- `GET /api/resumes` lists the owner's active library. `POST /api/resumes` accepts multipart field `resume`, with the existing PDF/DOCX MIME allowlist and 5 MiB limit. This is MIME validation, not a malware scan or document-content parser.
- `POST /api/resumes/:id/versions` requires active ownership. Successful replacement preserves the resume ID and creates a new version; existing versions remain immutable. Invalid/oversized replacement leaves the current pointer and bytes intact.
- `GET /api/resumes/:id/versions/:versionId/content` first permits the owner of an active library record. Merged PR #78 additionally permits a current recruiter only when an application for a posting they own references that exact version. This also works for archived library records. Owning an unrelated posting, knowing a version ID, or accessing another unsubmitted replacement grants no access.
- `?view=1` serves PDFs inline. Default downloads and DOCX responses stay attachments. Responses use `Cache-Control: private, no-store` and `X-Content-Type-Options: nosniff`.
- `DELETE /api/resumes/:id` archives the owner's library record. It disappears from the owner's library/content route and cannot be used for a new application. Existing application references and bytes remain retained; there is no automated purge.

The owner-only `getVersion` method remains the eligibility check used by Soudabeh's application submission. Merged #78 grants recruiter read access through the authorized application-tracking path; this does not allow replacement, deletion, enumeration of a candidate's library or submission with someone else's resume.

## Verification and remaining acceptance

See `AHMAD_PROFILE_ACCEPTANCE.md` for the tested revision, commands, actual process-restart evidence and limitations, and `AHMAD_PROFILE_HANDOFF.md` for the teammate integration contract. Tests include exact PDF/DOCX byte comparisons after process exit/restart, fresh login, profile isolation, rejected uploads/replacements, stable IDs, archival and recruiter access restricted to the submitted version.

The #80 stylesheet is preserved without edits. Browser rendering and the recruiter-dashboard click path still require verification; merged API tests do not establish those results. Keep #39 and #50-#53 open pending review, merge and remaining acceptance.
