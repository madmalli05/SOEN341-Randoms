# CareerConnect server and PostgreSQL setup

The server requires Node.js 22.12 or newer in the 22.x line, or 24 or newer (Node 20 is not supported: the resume PDF library `unpdf` declares Node 22 or newer; see #31), and PostgreSQL. Prisma owns the checked-in schema and migrations; application repositories use the PostgreSQL driver. Resume bytes remain in private filesystem storage while PostgreSQL stores ownership, metadata, immutable version references and application relations.

## First run

From the repository root:

```sh
cp .env.example .env            # Windows PowerShell: Copy-Item .env.example .env
# Replace each placeholder in the POSTGRES_* and matching *_DATABASE_URL values before using a shared machine.
docker compose up -d postgres postgres-test
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
# Register the intended account through the public job-seeker flow first.
npm run seed:recruiter --workspace server -- recruiter@example.com "Example Company"
npm run dev
```

The synthetic seed is repeatable. It creates `recruiter@example.com`, `jobseeker@example.com`, representative active/closed jobs and the demo-only password `Demo-password-123`. Normal startup after the first run is `docker compose up -d postgres` followed by `npm run dev`. Verify `GET http://localhost:3001/api/health` and the Vite-proxied `GET http://localhost:5173/api/health`.

Public registration always creates a job-seeker account. A trusted operator assigns recruiter access and a company to an existing account with the seed command; the server-side session then supplies that role and company. The company is applied automatically to each posting and cannot be overridden per posting. Recruiter accounts are directed to the recruiter dashboard and cannot access `/api/profile` or the job-seeker resume library.

## Test database and deliberate resets

`TEST_DATABASE_URL` must name a database ending in `_test`. Server tests read it from the environment or, if it is not set, from the repository `.env`. The test preparation script refuses any other database name, drops only that database's `public` schema, and reapplies the committed migration. Run:

```sh
docker compose up -d postgres-test
npm test
```

To deliberately reset development data, first back up anything needed, then run `npm run db:migrate -- --name reset` only when authoring a real migration. Do not point `TEST_DATABASE_URL` at the development database. `docker compose down` preserves development data; `docker compose down -v` deliberately removes the Docker volume.

## Existing local data

The old JSON/filesystem adapter is never deleted automatically. Preview an import first:

```sh
npm run db:import-local --workspace server
npm run db:import-local --workspace server -- --apply
```

Set `LEGACY_DATA_DIR` if the old `accounts.json` and `profile-resume/` directory are elsewhere. Set `CAREERCONNECT_DATA_DIR` for the destination. Preflight verifies every referenced resume file before writing. Apply copies bytes without overwriting existing files, imports existing salted scrypt hashes, and keeps originals unchanged. Back up private data before any migration.

## Repository contracts

- `AuthStore` persists users and hashed session tokens and exposes authenticated `id`, `role`, and optional `companyName`.
- `createUserStore` keeps the profile/resume route interface while storing metadata in PostgreSQL and bytes under `CAREERCONNECT_DATA_DIR/resume-files`.
- `JobRepository` supplies active listing/detail, recruiter-owned posting management, combined filters and stable `createdAt DESC, id ASC` pagination.
- `ApplicationRepository` supplies candidate/job uniqueness, immutable resume-version references, applicant summaries and transactional status history.
- The five database status values are `Applied`, `Under Review`, `Interview`, `Offered`, and `Rejected`.

Public jobs return `{ jobs, pagination: { page, limit, total, totalPages } }`.

## Recruiter and application APIs

Recruiter routes require an authenticated account with the server-side `recruiter` role. Public signup rejects role/company assignment. Register an account, then assign its role and company with:

```sh
npm run seed:recruiter --workspace server -- recruiter@example.com "Example Company"
```

The recruiter API exposes `GET/POST /api/recruiter/jobs`, `PATCH/DELETE /api/recruiter/jobs/:jobId`, and owner-only `GET /api/recruiter/jobs/:jobId/applications`. Create/edit validation is server-side, and posting ownership is checked for every mutation and applicant lookup. A posting with applications cannot be deleted; close it to preserve those records. Applicant listings and status changes use the shared application-tracking service and preserve the five allowed statuses and their history.

Job seekers submit an application to `POST /api/jobs/:jobId/applications` with an owned `resumeId` and `resumeVersionId`. Duplicate applications and closed/missing postings are rejected. Candidates can list and view their own applications at `GET /api/applications` and `GET /api/applications/:applicationId`. The owning recruiter can view the same application details and update its status through `PATCH /api/applications/:applicationId/status`; status changes are persisted with history. Submitted resume content is available to a recruiter only when that exact version is linked to an application for a posting they own. A candidate may remove a resume from their active library; its submitted versions remain archived and available only through the owning recruiter’s application.
