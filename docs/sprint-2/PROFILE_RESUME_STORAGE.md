# Profile and resume storage (local adapter)

The profile/resume feature currently uses a durable local filesystem adapter until the shared PostgreSQL/Prisma foundation is merged. It is intentionally behind the `createUserStore` interface so the feature routes do not depend on a database schema owned by another task.

- Account and profile metadata live under `data/` by default.
- Set `CAREERCONNECT_DATA_DIR` to choose another private writable directory. For example, `CAREERCONNECT_DATA_DIR=/var/lib/careerconnect/data npm run dev`.
- Resume bytes are stored under `profile-resume/users/<account-id>/resumes/<resume-id>/<version-id>.blob` below that directory. Filenames supplied by users are kept only as sanitized metadata; generated IDs form the storage paths.
- Directories are created with owner-only permissions where supported. Data files are written to temporary files and renamed into place. Uploads remain limited to PDF/DOCX MIME types and 5 MiB.
- Replacements create an immutable version and change the current-version pointer only after the bytes and metadata are saved. A failed replacement leaves the prior version current. Removing a resume hides it from the owner's library but retains its metadata and bytes for future application references.
- The repository's `.gitignore` excludes `data/`. Never commit account data, uploaded resumes, or real personal information. Back up private application data separately from source control.

This adapter provides local durable storage for Sprint 2 development. Once the PostgreSQL/Prisma foundation is available, retain these API behaviors while wiring profile/resume metadata to its agreed repository interface; keep uploaded bytes outside source control and avoid editing Haroune's schema independently.
