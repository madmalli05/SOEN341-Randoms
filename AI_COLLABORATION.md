# AI Collaboration and Project Handoff

Read this file before another human or AI assistant continues the project.

## Current Sprint 2 handoff (2026-10-22)

Superseded by the October 25 snapshot: main `da0257ce7f8140f757646dad25e04675e8b0fcdb` contains the merged foundation, all owner pages, recruiter role flow and Jobs-to-Apply integration. See `docs/sprint-2/INTEGRATED_VERIFICATION_2026-10-25.md`, current DELIVERY_AUDIT and INTEGRATION_HANDOFF. QA #86 remains open, inline PDF visual viewing is not verified in this browser, and personal-record/review gaps remain. Preserve other members' personal logs and the historical entries below; never infer hours, approvals or complete acceptance from merge state.

The Sprint 1 snapshots below are historical. Continue Sprint 2 using tracker #38, Tudor task #45 and `docs/sprint-2/INTEGRATION_HANDOFF.md` / `DELIVERY_AUDIT.md`. Main `6d85c9a` includes #77's local durable profile/resume storage; it does not yet include PostgreSQL, jobs/applications or server roles. Planning PR #76 and recruiter PR #78 are open at this snapshot; no approval/merge is implied. Preserve future tests as NOT RUN and log actual AI use, human time and remaining dependencies. Do not treat the historical in-memory contract or validation counts below as current.

## Project state

- Course/product: SOEN 341 Fall 2026 / CareerConnect
- Current sprint: Sprint 1
- Repository: https://github.com/madmalli05/SOEN341-Randoms
- Approved stack: React + TypeScript, Node.js + Express, PostgreSQL + Prisma, Jest/RTL/Supertest, GitHub Actions, Gemini API later
- Sprint 1 implementation scope includes registration/authentication and profile/resume functionality.
- Current cleanup baseline: `main` at commit `25282da`.
- Status: Sprint 1 implementation, planning, QA, and documentation have progressed through multiple merged pull requests. Remaining items must be determined from the current GitHub Issues, Project statuses, and required validation evidence rather than inferred from merged code alone.

## Source-of-truth order

1. Official course/project instructions
2. Team-approved decisions and meeting minutes
3. Current GitHub Issues and accepted pull requests
4. Sprint documents
5. This handoff
6. AI chat history

Never treat an unapproved AI suggestion as a team decision.

## Non-negotiable rules

- Log material AI use with the full prompt, relevant output, modifications, validation, decision, and reflection.
- Preserve requirement provenance: specification-derived, AI-generated, team-generated, or team-modified.
- Never relabel AI-generated text as human brainstorming.
- Do not invent decisions, approvals, test results, dates, contributors, or board state.
- Do not commit secrets, real resumes, or personal data.
- Keep later-sprint implementation out of Sprint 1 changes.
- Link work to an Issue and use a pull request for review.
- Update documentation and tests with behavior changes.

## Current technical contract

- `GET /api/health`: prototype health response
- `GET /api/profile`: synthetic demo profile
- `PUT /api/profile`: validated profile update
- `GET /api/resumes`: in-memory resume metadata
- `POST /api/resumes`: PDF/DOCX upload, maximum 5 MB
- `DELETE /api/resumes/:id`: removes a metadata record

The current stores are intentionally in memory. Do not silently describe them as PostgreSQL or production storage. Authentication ownership, Prisma persistence, secure object storage, malware scanning, retention, and access logging are later integration work.

## Validation snapshot

- Server: 5 Supertest tests passed
- Client: 1 React Testing Library test passed
- Server TypeScript build: passed
- Client TypeScript/Vite production build: passed
- Cloud visual QA: blocked because the remote browser cannot access workspace localhost; perform the manual flow in the demo guide on a team laptop

## Session handoffs

| Date (UTC) | Assistant/tool | Human operator | Issue/PR | Change | Validation | Next action |
|---|---|---|---|---|---|---|
| 2026-09-20 | ChatGPT Work with GitHub | Ahmad Malli | Repository setup | Created Sprint 1 repository foundation and initial backlog | Compared with the project brief and AI-disclosure rules | Team reviewed/extended planning |
| 2026-09-24 | ChatGPT Work with GitHub | Ahmad Malli | US-03, US-04 | Built the profile/resume prototype and finalized Ahmad's story-planning evidence | 6 tests and both production builds passed | Teammate reviews PR; team performs local visual/demo check and integrates authentication |

## Next safe actions

1. Reconcile remaining Sprint 1 records with the current GitHub Issues and Project.
2. Keep `Todo`, `In Progress`, and `Done` statuses synchronized with the GitHub Project.
3. Do not treat a merged pull request alone as proof that every Issue acceptance criterion is complete.
4. Complete each member's required AI log and supporting contribution evidence.
5. Perform any remaining validation required by the corresponding Issues before recording work as complete.
