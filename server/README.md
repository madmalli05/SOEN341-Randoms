# CareerConnect server and PostgreSQL setup

The server requires Node.js 20.19 or newer in the 20.x line, 22.12 or newer in the 22.x line, or 24 or newer (the minimum shared by Prisma 7 and Vite 7; see #31), and PostgreSQL. Prisma owns the checked-in schema and migrations; application repositories use the PostgreSQL driver. Resume bytes remain in private filesystem storage while PostgreSQL stores ownership, metadata, immutable version references and application relations.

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
npm run dev
```

The synthetic seed is repeatable. It creates `recruiter@example.com`, `jobseeker@example.com`, representative active/closed jobs and the demo-only password `Demo-password-123`. Public registration always creates `job_seeker`; clients cannot grant recruiter access. Use the seed or another controlled administrative script for recruiter accounts.

Normal startup after the first run is `docker compose up -d postgres` followed by `npm run dev`. Verify `GET http://localhost:3001/api/health` and the Vite-proxied `GET http://localhost:5173/api/health`.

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
- `createUserStore` keeps Ahmad's profile/resume route interface while storing metadata in PostgreSQL and bytes under `CAREERCONNECT_DATA_DIR/resume-files`.
- `JobRepository` supplies active listing/detail with combined filters and stable `createdAt DESC, id ASC` pagination.
- `ApplicationRepository` supplies candidate/job uniqueness and immutable `resumeVersionId` references for Soudabeh and Maliheh's routers.
- The five database status values are `Applied`, `Under Review`, `Interview`, `Offered`, and `Rejected`.

Public jobs return `{ jobs, pagination: { page, limit, total, totalPages } }`. Recruiter CRUD and application workflow routes remain owned by their feature branches.
