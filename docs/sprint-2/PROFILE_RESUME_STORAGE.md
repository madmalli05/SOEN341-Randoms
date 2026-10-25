# Profile and resume storage (local adapter)

The profile/resume feature currently uses a durable local filesystem adapter until the shared PostgreSQL/Prisma foundation is merged. It is intentionally behind the `createUserStore` interface so the feature routes do not depend on a database schema owned by another task.

- Account and profile metadata live under `data/` by default.
- Set `CAREERCONNECT_DATA_DIR` to choose another private writable directory. For example, `CAREERCONNECT_DATA_DIR=/var/lib/careerconnect/data npm run dev`.
- Resume bytes are stored under `profile-resume/users/<account-id>/resumes/<resume-id>/<version-id>.blob` below that directory. Filenames supplied by users are kept only as sanitized metadata; generated IDs form the storage paths.
- Directories are created with owner-only permissions where supported. Data files are written to temporary files and renamed into place. Uploads remain limited to PDF/DOCX MIME types and 5 MiB.
- Replacements create an immutable version and change the current-version pointer only after the bytes and metadata are saved. A failed replacement leaves the prior version current. Removing a resume hides it from the owner's library but retains its metadata and bytes for future application references.
- The repository's `.gitignore` excludes `data/`. Never commit account data, uploaded resumes, or real personal information. Back up private application data separately from source control.

This adapter provides local durable storage for Sprint 2 development. Once the PostgreSQL/Prisma foundation is available, retain these API behaviors while wiring profile/resume metadata to its agreed repository interface; keep uploaded bytes outside source control and avoid editing Haroune's schema independently.

## Verification update - October 20, 2026

PR #77, branch `feature/sprint-2-ahmad-profile-resume`, continues the existing implementation; no duplicate PR or authentication/schema rewrite was made.

- PDF records expose View PDF in a new tab. The same owner-protected content endpoint accepts `?view=1` for inline PDF display; default downloads and DOCX stay attachments. Responses are private/no-store with nosniff.
- Recovery tests construct a fresh AuthStore and app, log in again using disk-backed credentials, and read the saved profile and original resume bytes.
- Local adapter mutations refresh disk state at their synchronous commit boundary, preserving changes made after an overlapping request constructed its store. This adapter targets a single Node process; it is not a multi-process database substitute.
- Invalid and oversized replacements preserve the current version and its downloadable bytes. Existing version IDs remain stable, and removed records retain bytes and metadata.

### Remaining integration boundaries

Haroune's #40 PostgreSQL/Prisma foundation is absent from main and has no open implementation PR as of this check. Profile/resume metadata migration, job-seeker role enforcement, and application-aware recruiter access must be integrated with that foundation and #42. The current owner endpoint hides removed records; retaining bytes alone does not implement recruiter retrieval of an archived submitted version. Do not close #39 on this local adapter alone.

Local automated checks: `npm test` (28 server and 5 client tests), `npm run build` (server TypeScript and client TypeScript/Vite), and `git diff --check`. See PR #77 for the tested revision and latest CI. These are feature-branch checks; integrated acceptance, human review, and browser/demo verification remain pending. No human hours are recorded.
