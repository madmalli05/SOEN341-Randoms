# Run CareerConnect on a Mac

Updated for Sprint 2 on October 25, 2026. The old Lab 2 branch instructions without PostgreSQL do not apply to current main.

## First run

1. Use Node.js 22.12+ (22.x) or 24+. Node 20 is not supported: the resume PDF library needs Node 22 or newer. Node 23 is not supported by Prisma 7 (see #31). Open a new Terminal after installation.
2. Use current main or the specific PR revision being reviewed. Open Terminal in the folder containing the root `package.json`, `client` and `server`.
3. Install and open Docker Desktop before using Docker commands. `docker: command not found` means Docker is unavailable; `open -a Docker` cannot install it. Alternatively configure an existing PostgreSQL service using the repository's schema/migration setup.
4. Copy `.env.example` to `.env` without overwriting an existing configuration: `cp -n .env.example .env`. Set the database URLs and matching local PostgreSQL credentials. Keep an existing resume storage directory consistent; see [storage paths](../sprint-2/PROFILE_RESUME_STORAGE.md).
5. From the repository root run:

```sh
docker compose up -d --wait postgres postgres-test
npm ci
npm run db:generate
npm run db:deploy --workspace server
npm run db:seed
npm run dev
```

6. Leave that terminal running and open http://localhost:5173. The API runs at http://localhost:3001. The server requires `.env`/`DATABASE_URL` and a reachable PostgreSQL database.
7. Stop with Control + C. Normal subsequent startup is `docker compose up -d postgres`, then `npm run dev` from the same folder.

Use `localhost`; port 5173 is fixed for the origin check. See [server setup](../../server/README.md) for seed accounts, test-database safeguards and non-destructive legacy import. Do not reset volumes or overwrite existing configuration to troubleshoot startup.

## Profile/resume demonstration to execute

These steps are a checklist, not a claim that manual QA has passed.

1. Register a synthetic candidate or use a seeded account. Save name, headline, location and skills.
2. Upload real synthetic PDF and DOCX documents of at most 5 MiB. Show PDF viewing and file downloading.
3. Replace a resume; show its stable resume ID and separate immutable versions. Submit an invalid/oversized replacement and verify the previous file is still usable.
4. Stop and restart the API with the same database/file directory; log in again and verify saved profile, metadata and downloaded bytes.
5. Remove the library entry; verify it disappears and is no longer available from the candidate library.
6. Using a second synthetic account, check profile separation and denial of another candidate's file/mutations.
7. On merged #78, submit a resume to an owned posting, replace/remove it from the candidate library, and retrieve the original submitted version as the posting's recruiter. Confirm unrelated accounts are denied. Record the browser result in #50-#53/#44.
8. Record the actual SHA, screenshots/results and reviewer in #50-#53. See [automated execution evidence and blockers](../sprint-2/AHMAD_PROFILE_ACCEPTANCE.md).

## Persistence boundaries

Accounts, sessions, profiles, resume metadata and application version references use PostgreSQL. Resume bytes remain private filesystem files; keep both stores and back them up together. Logout/expiration invalidates sessions. Library removal archives metadata and retains submitted bytes, rather than changing an existing application's reference. No production deployment or real-document content scan is claimed.

## If startup fails

- `node` or `npm` not found: install a supported Node release and reopen Terminal.
- `docker` not found or Docker application not found: install Docker Desktop (subject to your laptop's software policy), then start it; rerunning Compose cannot create the missing installation.
- `DATABASE_URL is required`: check the repository-root `.env` and its `DATABASE_URL` entry.
- Database connection refused: check that PostgreSQL is running and the URL credentials/port match the configured service.
- Vite `/api/auth/me` proxy `ECONNREFUSED`: the API is not listening; fix its earlier error in the terminal first.
- `ENOENT ... package.json`: change into the project root.
- Port already in use: stop the other app instance.

## Sprint 3 application analytics (#96)

See the [analytics demo and acceptance checks](../sprint-3/ANALYTICS_DEMO.md) and [metric/API definitions](../sprint-3/APPLICATION_ANALYTICS.md) for the candidate-only Analytics page. Existing setup and Apply flow are unchanged.
