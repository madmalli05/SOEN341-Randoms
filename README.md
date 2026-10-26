# CareerConnect

CareerConnect is a web-based job-search and application-tracking platform for SOEN 341 (Fall 2026). It is being developed through four Agile sprints using GitHub-based planning, collaboration, review, testing, and continuous integration.

## Sprint 2 implementation status

October 25 verification on main `da0257ce`: all four feature pages and Jobs-to-Apply are integrated. Fresh tests passed 54 server and 39 client cases, both builds, and the real candidate-to-recruiter status flow. See [integrated verification](docs/sprint-2/INTEGRATED_VERIFICATION_2026-10-25.md) for evidence, seeded demo use, and remaining inline-PDF visual/QA/personal-record checks. The paragraphs below describe the earlier implementation handoff; final acceptance is not implied by merge state.

Current main includes registration/login, PostgreSQL-backed profile/resume metadata, private filesystem resume bytes, immutable versions, jobs search and application submission/status tracking (#77/#80/#81/#79/#82/#83). Merged PR #78 authorizes access to exact submitted versions. The #39 follow-up adds actual server-restart verification and reliable local test environment loading. Recruiter workflow PR #78 is merged. Browser acceptance and peer review remain outstanding; implementation is not final sprint acceptance.

Profiles and resume files survive server restarts when the same database and file directory are retained. See [profile/storage contract](docs/sprint-2/PROFILE_RESUME_STORAGE.md) and [Ahmad's execution evidence](docs/sprint-2/AHMAD_PROFILE_ACCEPTANCE.md) for tested behavior and remaining checks.

## Identified problem and proposed solution

Job seekers often spread resumes, saved postings, application records, deadlines, and interview notes across unrelated tools. CareerConnect will centralize that workflow for job seekers and recruiters while adding one meaningful generative-AI feature and one original team feature in later sprints.

## Technology stack

| Layer | Selected technology |
|---|---|
| Frontend | React + TypeScript + Vite |
| Backend | Node.js + Express |
| Database | PostgreSQL + Prisma migrations; pg repositories |
| Authentication | Server sessions with PostgreSQL persistence |
| Testing | Jest, React Testing Library, Supertest |
| CI/CD | GitHub + GitHub Actions |
| Generative AI | Gemini API (later sprint) |

## Run the current app

Use Node.js 22.12+ or a compatible newer version; this follow-up was tested on Node.js 24.22.1. Docker Desktop must be installed and running for the Compose commands below.

PostgreSQL is required for the Sprint 2 foundation. Copy `.env.example` to `.env`, replace the local placeholder passwords, and run:

```bash
docker compose up -d postgres postgres-test
npm ci
npm run db:generate
npm run db:deploy --workspace server
npm run db:seed
npm run dev
```

Open http://localhost:5173. The API runs at http://localhost:3001.

```bash
npm test
npm run build
```

See [server setup and data migration](server/README.md) for normal startup, isolated test-database safeguards, deliberate reset instructions, and the non-destructive legacy JSON import.

Do not use real resumes or personal information. PostgreSQL metadata, sessions and filesystem resume bytes persist across server restarts until deliberately removed.

## Historical Sprint 1 deliverables (original checklist)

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

- `client/`: React features and workspace navigation
- `server/`: Express API, PostgreSQL repositories and tests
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

See [the updated Mac startup and demonstration guide](docs/lab-2/RUN_AND_DEMO.md). Complete the PostgreSQL setup above before `npm run dev`, then open http://localhost:5173. Accounts, session records, profiles and resume metadata are persisted in PostgreSQL; resume bytes stay in the configured private filesystem directory. Session expiration/logout still apply. Use synthetic accounts/documents for the demo.
