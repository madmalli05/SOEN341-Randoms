# Test Strategy

**Owner:** David Ungureanu (Testing and quality / Review coordinator)
**Related Issues:** #23 (TASK-08 Add continuous-integration checks), #24 (TASK-09 Demo)
**Status:** Draft for team approval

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

## 3. Rules

1. `main` is protected: changes arrive only through pull requests.
2. The **Test and build** CI check must pass before merge.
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

Branch pending. Minimum automated checks expected in the PR:

- [ ] Register with valid details → account created
- [ ] Register with an email already in use → rejected
- [ ] Register with invalid email or weak password → validation error (400)
- [ ] Sign in with correct credentials → session/token issued
- [ ] Sign in with wrong password → rejected (401), no session
- [ ] Sign out → session no longer valid
- [ ] Frontend form shows validation and error messages

### US-03 Manage a user profile / US-04 Upload and manage resumes (#3, #4)

Branch: `feature/sprint-1-ahmad-profile-resume`. Existing automated coverage (verified locally: 6 tests passing, build succeeds):

| Criterion | Test |
|---|---|
| Current profile can be viewed | `server/test/profile-resume.test.ts` – returns the current profile |
| Valid profile changes are saved | updates a valid profile |
| Invalid profile data is rejected (400) | rejects an invalid profile |
| PDF upload, listing and deletion | uploads, lists, and deletes a PDF resume |
| Unsupported file types rejected | rejects unsupported file types |
| Profile and resume sections render | `client/src/App.test.tsx` |

Suggested additions (not blocking Sprint 1):

- [ ] Reject a file larger than 5 MB
- [ ] Accept a DOCX file
- [ ] Frontend shows the error message for a rejected upload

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
