# Test Strategy

**Owner:** David Ungureanu (Testing and quality / Review coordinator)
**Related Issues:** #23 (TASK-08 Add continuous-integration checks), #24 (TASK-09 Demo)
**Status:** Updated 2026-09-27 to match `main` at `3ca5ff3`; pending team review

## 1. Purpose

Make every change to `main` verifiable: each story is checked against its acceptance criteria, covered by automated tests where practical, and validated by CI before merge. This supports the [Definition of Done](DEFINITION_OF_DONE.md) and the review rules in [Team Process](TEAM_PROCESS.md).

## 2. Test levels and tools

| Level | Tool | Location | What it covers |
|---|---|---|---|
| API / integration | Jest + Supertest | `server/test/` | Express routes: status codes, validation errors, happy paths |
| Unit (backend) | Jest | `server/test/` | Validation schemas (Zod), store/service logic |
| Component (frontend) | Jest + React Testing Library (jsdom) | `client/src/*.test.tsx` | Rendering, form input, success and error messages |
| Build / type check | TypeScript + Vite | `npm run build` | Type errors and broken builds in client and server |
| Continuous integration | GitHub Actions | `.github/workflows/ci.yml` | Runs install, all tests, and build on every PR and push to `main` |
| Manual acceptance | Checklist in the Issue / PR | GitHub | Acceptance criteria that are not automated (UI flow, demo steps) |

Commands (from the repository root):

```bash
npm ci          # clean install of all workspaces
npm test        # server tests, then client tests
npm run build   # server compile, then client type check + build
```

Since the application scaffold was merged, CI runs install, tests and build in full. Before that, it skipped those steps with a notice because `main` had no root `package.json`.

## 3. Rules

1. Changes reach `main` through pull requests (team rule in CONTRIBUTING.md). Branch protection that would enforce this technically has **not been verified** as of 2026-09-27.
2. The **Test and build** CI check must pass before merge. This is a team rule; GitHub only enforces it if branch protection is enabled (not verified).
3. At least **one approving review** from a teammate other than the author.
4. New backend routes get at least one success test and one failure test.
5. New UI components get at least one render or interaction test.
6. The reviewer checks the linked Issue's acceptance criteria and ticks them in the PR template.
7. Defects found in review or testing are opened as Issues and linked to the story.
8. Tests use **synthetic data only**: no real resumes, emails, or personal information.

## 4. Acceptance criteria format

Acceptance criteria should be testable and written as Given / When / Then:

> **Given** a registered user
> **When** they sign in with a wrong password
> **Then** an error is shown and no session is created

A story that lacks testable criteria does not meet the [Definition of Ready](DEFINITION_OF_READY.md).

## 5. Sprint 1 test plan

### US-01 Register an account / US-02 Sign in and sign out (#1, #2)

Status on `main` at `3ca5ff3`: **not implemented** (no registration, login or logout routes or UI). Issues #1 and #2 remain open. Minimum automated checks expected in the PR that adds them:

- [ ] Register with valid details → account created
- [ ] Register with an email already in use → rejected
- [ ] Register with invalid email or weak password → validation error (400)
- [ ] Sign in with correct credentials → session/token issued
- [ ] Sign in with wrong password → rejected (401), no session
- [ ] Sign out → session no longer valid
- [ ] Frontend form shows validation and error messages

### US-03 Manage a user profile / US-04 Upload and manage resumes (#3, #4)

Merged into `main`. Automated coverage at `3ca5ff3`, including the regression tests added in `server/test/resume-upload-limits.test.ts` (14 tests in total: 13 server, 1 client):

| Criterion | Test |
|---|---|
| Current profile can be viewed | `server/test/profile-resume.test.ts` – returns the current profile |
| Valid profile changes are saved | updates a valid profile |
| Invalid profile data is rejected (400) | rejects an invalid profile |
| PDF upload, listing and deletion | uploads, lists, and deletes a PDF resume |
| Unsupported file types rejected | rejects unsupported file types |
| Profile and resume sections render | `client/src/App.test.tsx` |
| DOCX resumes are accepted | `server/test/resume-upload-limits.test.ts` – accepts a DOCX resume |
| A file of exactly 5 MB is accepted | accepts a PDF of exactly 5 MB |
| Files over 5 MB are rejected (413) and not listed | rejects a PDF larger than 5 MB and does not list it |
| Upload without a file is rejected (400) | rejects an upload with no file |
| Deleting an unknown resume returns 404 | returns 404 when deleting an unknown resume |
| Whitespace-only name and over-long headline are rejected | rejects a whitespace-only full name; rejects a headline longer than 120 characters |
| A rejected update leaves the saved profile unchanged | keeps the previous profile when an update is rejected |

Suggested additions:

- [x] Reject a file larger than 5 MB (added 2026-09-27)
- [x] Accept a DOCX file (added 2026-09-27)
- [ ] Frontend shows the error message for a rejected upload

Manual browser verification of these stories is recorded in [Final Demo Verification](../sprint-1/FINAL_DEMO_VERIFICATION.md). Amal's independent checks are in [AMAL_MANUAL_ACCEPTANCE.md](../sprint-1/AMAL_MANUAL_ACCEPTANCE.md).

## 6. Evidence collected each sprint

- Screenshot or link of a green **Test and build** run on each merged PR
- PR links showing review approvals
- Issues closed with acceptance criteria ticked
- `npm test` output attached to the PR "Validation performed" section

## 7. Later sprints

- Coverage reporting (`jest --coverage`) with a team-agreed target
- Tests for authentication integration, persistence (PostgreSQL/Prisma), job postings, search, applications
- Gemini features tested with the API mocked
- Deployment checks (Vercel / Render) after merges to `main`


## Sprint 3 update (#95)

- CI now also applies the real Prisma migrations and seed to a separate database and fails on schema drift (`prisma migrate diff --exit-code`). It pins Node 22, blanks `GEMINI_API_KEY`, and writes the commit plus each step's outcome to the job summary.
- `server/scripts/prepare-test-db.ts` applies every migration folder in order, not only the first one.
- Time-dependent features (posting deadlines, reminders) take an injectable clock through `createApp({ now })`, so Montreal date boundaries and daylight saving are tested deterministically.
- `server/test/acceptance-sprint3.test.ts` holds the cross-feature Sprint 3 acceptance cases. The story-to-test map and PASS/NOT RUN status are in [docs/sprint-3/ACCEPTANCE_MATRIX.md](../sprint-3/ACCEPTANCE_MATRIX.md).
