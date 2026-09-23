# CareerConnect

CareerConnect is a web-based job-search and application-tracking platform for SOEN 341 (Fall 2026). It is being developed through four Agile sprints using GitHub-based planning, collaboration, review, testing, and continuous integration.

## Identified problem

Job seekers often spread resumes, saved postings, application records, deadlines, and interview notes across unrelated tools. This makes it difficult to understand the current state of a job search. Recruiters also need a clear way to publish opportunities and review applicants.

## Proposed solution

CareerConnect will centralize the job-search workflow. Job seekers will be able to maintain a profile and resumes, discover opportunities, submit and track applications, and receive useful reminders. Recruiters will be able to manage postings and applicants. The final product will include at least one meaningful generative-AI feature and one additional original feature proposed by the team.

## Primary users

- Job seekers
- Recruiters

## Initial feature scope

- Account registration and authentication
- Profile management
- Resume upload and management
- Recruiter job-posting management
- Job search and filtering
- Application submission
- Application-status tracking
- Application-history dashboard
- Deadline notifications and reminders
- Saved jobs and favourites
- At least one generative-AI feature
- At least one additional original team feature

The detailed scope and story provenance are maintained in [Features and Scope](docs/sprint-1/FEATURES_AND_SCOPE.md) and [User Story Catalog](docs/sprint-1/USER_STORY_CATALOG.md).

## Team

| Member | GitHub username | Initial Sprint 1 role |
|---|---|---|
| Ahmad Malli | `madmalli05` | Repository coordinator |
| Maliheh Sharafi | `MalihehSharafi` | Requirements & Planning Coordinator |
| TBD | TBD | TBD |
| TBD | TBD | TBD |

The team must replace every `TBD` after membership and responsibilities are confirmed.

## Technology stack

| Layer | Selected technology |
|---|---|
| Frontend | React + TypeScript |
| Backend | Node.js + Express |
| Database | PostgreSQL + Prisma |
| Authentication | TBD (JWT under consideration) |
| Testing | Jest, React Testing Library, Supertest |
| CI/CD | GitHub + GitHub Actions|
| Generative AI integration | Gemini API |

Deployment, storage, and cloud services will be evaluated and selected during later sprints.

## Repository map

- `.github/`: issue and pull-request templates
- `AI_Log/`: per-member AI-use records and PDF submission sources
- `docs/ai/`: AI-generated and team-generated requirements kept separate
- `docs/contributions/`: detailed individual-contribution records
- `docs/decisions/`: decision history
- `docs/meetings/`: meeting-minutes instructions and templates
- `docs/process/`: team workflow, review rules, and readiness/completion definitions
- `docs/risks/`: Sprint 1 risk register
- `docs/sprint-1/`: Sprint 1 scope, backlog, planning, and work plan
- `src/`: application code
- `tests/`: automated tests

## Sprint 1 deliverables

- [x] Repository initialized
- [x] Documentation structure created
- [x] AI-collaboration protocol created
- [x] Team process and review rules drafted
- [x] Sprint planning and work-plan templates created
- [x] Initial 15 user-story issues created
- [ ] All team members added and permissions verified
- [ ] GitHub Project board configured
- [ ] Team-generated brainstorming session completed
- [ ] Final 15 stories approved by the team
- [ ] Stories assigned, estimated, prioritized, and scheduled
- [x] Technology stack approved
- [ ] Two basic features implemented and demonstrated
- [ ] Each member's Sprint 1 AI log exported as PDF
- [ ] Final Sprint 1 submission document assembled

## Setup

Setup instructions will be added after the team approves the technology stack and application scaffold. Until then, do not invent commands or dependencies.

## Working agreements

Read [CONTRIBUTING.md](CONTRIBUTING.md), [Team Process](docs/process/TEAM_PROCESS.md), and [AI Collaboration](AI_COLLABORATION.md) before contributing. Every AI-assisted activity must also follow [AI Log Instructions](AI_Log/README.md).

## Repository

https://github.com/madmalli05/SOEN341-Randoms
