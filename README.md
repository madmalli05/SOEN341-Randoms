# CareerConnect

CareerConnect is a web-based job-search and application-tracking platform for SOEN 341 (Fall 2026). It is being developed through four Agile sprints using GitHub-based planning, collaboration, review, testing, and continuous integration.

## Sprint 1 status

Sprint 1 establishes the backlog and demonstrates two small vertical slices. This branch contains Ahmad Malli's assigned US-03/US-04 profile and resume prototype; it does not implement the whole product.

Implemented here:

- Edit and validate a synthetic job-seeker profile
- Upload, list, and remove synthetic PDF/DOCX resume metadata
- Server-side MIME and 5 MB upload checks
- Supertest and React Testing Library coverage
- Reproducible demo and acceptance-evidence document

Explicitly deferred: production authentication integration, PostgreSQL/Prisma persistence, secure object storage, deployment, search, applications, dashboards, recruiter workflows, notifications, and Gemini functionality.

## Identified problem and proposed solution

Job seekers often spread resumes, saved postings, application records, deadlines, and interview notes across unrelated tools. CareerConnect will centralize that workflow for job seekers and recruiters while adding one meaningful generative-AI feature and one original team feature in later sprints.

## Technology stack

| Layer | Selected technology |
|---|---|
| Frontend | React + TypeScript + Vite |
| Backend | Node.js + Express |
| Database | PostgreSQL + Prisma (later integration) |
| Authentication | Team authentication branch; integration pending |
| Testing | Jest, React Testing Library, Supertest |
| CI/CD | GitHub + GitHub Actions |
| Generative AI | Gemini API (later sprint) |

## Run the Sprint 1 prototype

Requires Node.js 20.19 or newer in the 20.x line, 22.12 or newer in the 22.x line, or 24 or newer (the minimum shared by Prisma 7 and Vite 7; see #31). Check with `node -v`.

PostgreSQL is required for the Sprint 2 foundation (Docker Desktop is the simplest way to run it). Copy `.env.example` to `.env` (`cp .env.example .env` on macOS/Linux, `Copy-Item .env.example .env` in Windows PowerShell), replace the local placeholder passwords on any shared machine, and run:

```bash
docker compose up -d postgres postgres-test
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Open http://localhost:5173. The API runs at http://localhost:3001.

```bash
npm test
npm run build
```

`npm test` resets and uses only the isolated test database named in `TEST_DATABASE_URL` (read from `.env`; the name must end in `_test`), so keep `docker compose up -d postgres-test` running.

See [server setup and data migration](server/README.md) for normal startup, isolated test-database safeguards, deliberate reset instructions, and the non-destructive legacy JSON import.

Do not use real resumes or personal information. PostgreSQL metadata, sessions and filesystem resume bytes persist across server restarts until deliberately removed.

## Sprint 1 deliverables

- [x] Repository and documentation structure
- [x] AI collaboration and disclosure protocol
- [x] Team process and review rules
- [x] Initial Issues and work-plan structure
- [x] Final 15-story catalog with separated provenance
- [x] Technology stack recorded
- [x] Ahmad's US-03/US-04 prototype and automated checks proposed in a PR
- [ ] All team members and GitHub usernames confirmed
- [ ] Team verifies the existing GitHub Project fields/cards
- [ ] Team approves estimates, priorities, owners, and final stories
- [ ] Registration/login branch integrated and end-to-end authentication checked
- [ ] Second team feature branch demonstrated
- [ ] Each member exports their own Sprint 1 AI log as PDF
- [ ] Team assembles and submits the final Sprint 1 document

## Repository map

- `client/`: React Sprint 1 prototype
- `server/`: Express Sprint 1 API and tests
- `AI_Log/`: per-member AI-use records
- `docs/ai/`: separated AI-generated and team-generated requirement sources
- `docs/contributions/`: individual contribution evidence
- `docs/decisions/`: decision history
- `docs/meetings/`: meeting minutes
- `docs/process/`: workflow and definitions of ready/done
- `docs/risks/`: risk register
- `docs/sprint-1/`: Sprint 1 planning and demo evidence

See [Ahmad's demo guide](docs/sprint-1/AHMAD_PROFILE_RESUME_DEMO.md), [User story planning](docs/sprint-1/USER_STORY_PLANNING.md), [CONTRIBUTING.md](CONTRIBUTING.md), and [AI collaboration](AI_COLLABORATION.md).




## Registration/login and Lab 2 demo

See [the Mac startup and TA demonstration guide](docs/lab-2/RUN_AND_DEMO.md). The Lab 2 guide describes the earlier `feature/lab2-registration-login` branch, which ran without a database. On current `main`, complete the PostgreSQL setup above first, then run `npm run dev` and open http://localhost:5173. Create a synthetic demo account, or use the seeded `jobseeker@example.com` / `recruiter@example.com` accounts (demo password `Demo-password-123`). Accounts, sessions, profiles and resume metadata are stored in PostgreSQL and persist across server restarts.
