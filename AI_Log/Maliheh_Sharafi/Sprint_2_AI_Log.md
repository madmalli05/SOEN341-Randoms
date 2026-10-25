# Maliheh Sharafi — Sprint 2 AI Usage Log

**Team member:** Maliheh Sharafi<br>
**Sprint:** 2<br>
**Project:** CareerConnect<br>

---

## Entry AI-001

**Task ID/Title:** #43 — Recruiter posting and applicant workflow starter (Reconnaissance)<br>
**Date:** 2026-10-18<br>
**Purpose of AI Use:** Audit issue #43, tracker #38, and unmerged PR #76 to identify role constraints, verify external status service availability (issue #42), and plan a minimal starter scope.<br>
**AI Tool:** AI assistant using Copilot SDK in VS Code<br>
**Related Issue/PR/File:** Issue #43; tracker #38; planning PR #76<br>
**Responsible Person:** Maliheh Sharafi<br>

### Complete prompt or chat link

```text
Hey, can you take a look at issue #43, tracker #38, and the unmerged API contract in PR #76 for me?

Check out the repo to see what role checks are already in place and figure out if issue #42's status service is actually available. Use your best judgment to map out a clean, minimal way to get the recruiter posting stuff started without overstepping bounds. Let me know what you find and what your game plan is.
```

### Relevant AI response

```text
Inspected issue #43, tracker #38, and PR #76 contract definitions. PR #76 sets out a recruiter-only role model with specific posting and application schemas.

Checked issue #42 across published branches and open PRs: no application persistence or status service is currently available or merged. Proposed approach: implement an explicit injectable application-list service interface that returns a clear service-unavailable error rather than falsely returning empty applicant arrays. Recruiter status mutation will remain deferred to the application-service owner.
```

### AI-suggested content

- Architectural breakdown of required recruiter job posting endpoints and role enforcement boundaries.
- Injectable application-list service pattern to handle missing upstream dependency (#42).

### Validation

- Cross-referenced issue #43 acceptance criteria against PR #76 API specifications and tracker #38.
- Verified remote branch states for issue #42 via Git inspection.

### Decision

Accepted

### Reflection

The prompt empowered the AI to investigate dependencies autonomously. This prevented premature integration attempts with a non-existent status service and established a clear decoupling strategy.

---

## Entry AI-002

**Task ID/Title:** #43 — Server-derived account roles and local seed command<br>
**Date:** 2026-10-18<br>
**Purpose of AI Use:** Implement authoritative server-side role resolution, protect role fields from client spoofing, and provide a developer seed command for testing.<br>
**AI Tool:** AI assistant using Copilot SDK in VS Code<br>
**Related Issue/PR/File:** Server auth middleware; session service; seed scripts<br>
**Responsible Person:** Maliheh Sharafi<br>

### Complete prompt or chat link

```text
We need a solid way to handle account roles on the backend. Can you build out server-derived account roles and an admin-only local seed command?

Feel free to structure the auth/session layer however makes the most sense, just make sure security boundaries are locked down tight at the API level before we touch any UI parts.
```

### Relevant AI response

```text
Implemented server-derived role attribution within the authentication session middleware. The role attribute is derived strictly from verified account records rather than untrusted request bodies.

Added an admin-restricted local seed CLI command to populate preconfigured recruiter and job-seeker test accounts with correct credentials and role assignments for development.
```

### AI-suggested content

- Session extraction logic binding authenticated users to immutable session roles.
- Seed utility script for populating deterministic test users (`recruiter@example.com`, `candidate@example.com`).

### Validation

- Server unit tests verifying unauthorized role tampering in session headers return HTTP 403.
- Executed local seed script and confirmed database state reflects expected roles.

### Decision

Accepted

### Reflection

Delegating architectural structuring of the session layer to the AI produced clean separation of concerns, keeping role logic firmly on the server side.

---

## Entry AI-003

**Task ID/Title:** #43 — Recruiter-owned posting routes and dashboard scaffold<br>
**Date:** 2026-10-18<br>
**Purpose of AI Use:** Scaffold recruiter-specific REST endpoints with ownership guards and create the initial client-side dashboard view.<br>
**AI Tool:** AI assistant using Copilot SDK in VS Code<br>
**Related Issue/PR/File:** `server/routes/recruiter.ts`, `src/features/recruiter/RecruiterDashboard.tsx`<br>
**Responsible Person:** Maliheh Sharafi<br>

### Complete prompt or chat link

```text
Let's build out the recruiter-owned posting routes, CRUD endpoints, and a basic recruiter dashboard matching PR #76.

Go ahead and set up the routes and views, making sure ownership checks are fully enforced so recruiters can only mess with their own job posts. Add some solid unit and integration tests to prove it works.
```

### Relevant AI response

```text
Implemented recruiter posting endpoints:
- POST /api/recruiter/jobs (creates job owned by authenticated recruiter)
- GET /api/recruiter/jobs (lists only postings owned by caller)
- PATCH /api/recruiter/jobs/:jobId (ownership verification guard returns 404 for non-owned jobs)
- GET /api/recruiter/jobs/:jobId/applications (owner-guarded applicant summaries)

Built RecruiterDashboard component rendering the recruiter's active and closed postings with action triggers. Added initial test coverage for ownership validation and UI state rendering.
```

### AI-suggested content

- Endpoints for `POST`, `GET`, and `PATCH` under `/api/recruiter/jobs`.
- React component `RecruiterDashboard` displaying tabular posting lists and applicant counts.
- Route-level ownership guard returning 404 for unowned postings to prevent ID enumeration.

### Validation

- Ran server tests: `npm test --workspace server` (24/24 passing).
- Ran client unit tests: `npm test --workspace client -- src/features/recruiter/RecruiterDashboard.test.tsx` (passing).

### Decision

Accepted

### Reflection

Returning 404 instead of 403 for unauthorized job modifications was a sound security recommendation by the assistant, preventing attackers from probing valid job IDs.

---

## Entry AI-004

**Task ID/Title:** #43 — Recruiter dashboard integration into app shell<br>
**Date:** 2026-10-18<br>
**Purpose of AI Use:** Mount the recruiter dashboard in the main application shell, handle authenticated workspace routing, and configure recruiter navigation.<br>
**AI Tool:** AI assistant using Copilot SDK in VS Code<br>
**Related Issue/PR/File:** `src/App.tsx`, `src/Auth.test.tsx`, `src/App.test.tsx`<br>
**Responsible Person:** Maliheh Sharafi<br>

### Complete prompt or chat link

```text
Now let's wire that recruiter dashboard into the actual authenticated app shell.

Figure out the best routing when a recruiter logs in or restores a session, set up proper recruiter-only navigation links, and make sure everything with job-seeker routing stays completely untouched and working. Drop in some tests for login states and view switching too.
```

### Relevant AI response

```text
Integrated RecruiterDashboard into App.tsx shell:
- Configured dynamic landing view: authenticated sessions with role 'recruiter' default directly to the recruiter dashboard upon initial login or session restoration.
- Created recruiter-specific navigation header items (Dashboard, Profile) while conditionally hiding seeker navigation links.
- Preserved existing job-seeker routes and public fallback behavior without modification.
- Added client test suites covering recruiter login flow, session restoration, and view switching.
```

### AI-suggested content

- Role-based conditional rendering block in `App.tsx`.
- Test assertions in `App.test.tsx` and `Auth.test.tsx` verifying session restoration for recruiter accounts.

### Validation

- Executed `npm run test --workspace client -- --runTestsByPath src/Auth.test.tsx src/features/recruiter/RecruiterDashboard.test.tsx src/App.test.tsx` (3 suites, 9 tests passed).
- Executed `npm run build --workspace client` (TypeScript checking and Vite build succeeded).

### Decision

Accepted

### Reflection

The high-agency direction allowed the assistant to handle both navigation state and session restoration comprehensively in one pass without regressions to the job-seeker flow.

---

## Entry AI-005

**Task ID/Title:** #43 — Registration role selection (Recruiter opt-in checkbox)<br>
**Date:** 2026-10-18<br>
**Purpose of AI Use:** Implement a recruiter registration opt-in checkbox, forward selected role to backend, and configure initial landing redirects.<br>
**AI Tool:** AI assistant using Copilot SDK in VS Code<br>
**Related Issue/PR/File:** `src/features/auth/RegisterForm.tsx`, `server/routes/auth.ts`<br>
**Responsible Person:** Maliheh Sharafi<br>

### Complete prompt or chat link

```text
I want to change how signup works: can you add a checkbox for users to opt into a recruiter account (unchecked by default)?

When they check it, pass that role to the server, send them straight to their dashboard after signup, and make sure the server blocks recruiters from accessing job-seeker profile endpoints. Keep normal job-seeker signups working exactly like they used to.
```

### Relevant AI response

```text
Updated registration workflow:
- Added 'Register as Recruiter' checkbox (unchecked default) to registration form.
- Transmitted requested role payload to POST /api/auth/register with server-side validation rejecting arbitrary role values.
- Configured immediate redirect to recruiter dashboard upon successful registration when recruiter role is selected.
- Configured server-level route guards rejecting recruiter accounts from job-seeker profile and resume creation endpoints (HTTP 403).
```

### AI-suggested content

- UI checkbox component with controlled state binding.
- Server validation schema ensuring requested role matches allowed enum values (`recruiter` | `job_seeker`).
- Route authorization check blocking recruiters from seeker profile management.

### Validation

- Executed complete test suite: server 26/26 tests passed; client 9/9 tests passed.
- Verified manual test case: registering as recruiter restricts profile creation; registering unchecked retains standard seeker behavior.

### Decision

Accepted

### Reflection

Allowing role selection at registration was an explicit product pivot from the original PR #76 plan. The AI adapted the architecture smoothly while maintaining server-side enforcement.

---

## Entry AI-006

**Task ID/Title:** #43 — Product-flow reconciliation and authorization policy audit<br>
**Date:** 2026-10-18<br>
**Purpose of AI Use:** Audit authorization rules to reconcile user-driven signup selection with server authority and update test suites accordingly.<br>
**AI Tool:** AI assistant using Copilot SDK in VS Code<br>
**Related Issue/PR/File:** Server auth middleware; test specifications in `server/tests/auth.test.ts`<br>
**Responsible Person:** Maliheh Sharafi<br>

### Complete prompt or chat link

```text
Since we just added that registration checkbox, it kind of overrides the old API contract rule saying public signups couldn't choose recruiter.

Can you review our auth logic to make sure users can pick their role at signup, but the server still acts as the strict gatekeeper protecting routes and blocking unauthorized role switching? Update any affected tests to match.
```

### Relevant AI response

```text
Audited authorization logic across API boundaries:
- Confirmed that while public registration accepts role preference, the authenticated server session remains authoritative.
- Verified that role updates post-registration are locked and cannot be mutated via standard user profile patches.
- Updated authentication test suites to formally test:
  1. Successful recruiter role persistence through subsequent logins.
  2. Rejection of invalid/malformed role strings during registration.
  3. Strict server-side blocking of recruiter tokens hitting seeker-only endpoints.
```

### AI-suggested content

- Formal role authorization matrix in auth middleware documentation.
- Negative test cases asserting rejection of privilege escalation attempts.

### Validation

- Ran `npm test --workspace server` (all 26 tests passed).
- Checked `git diff --check` to verify no leftover debugging code or formatting issues.

### Decision

Accepted

### Reflection

Reconciling specification drift between initial planning docs and evolving product choices is critical. The AI helped document the rationale so team reviews understand why signup role selection was permitted.

---

## Entry AI-007

**Task ID/Title:** #43 — In-memory application store and candidate apply endpoint<br>
**Date:** 2026-10-18<br>
**Purpose of AI Use:** Implement a reliable in-memory application store, candidate application submission flow, and active job listings search.<br>
**AI Tool:** AI assistant using Copilot SDK in VS Code<br>
**Related Issue/PR/File:** `server/services/applicationStore.ts`, `server/routes/jobs.ts`<br>
**Responsible Person:** Maliheh Sharafi<br>

### Complete prompt or chat link

```text
Since the application service isn't built yet, can you whip up a temporary in-memory application store for us?

Implement the candidate apply endpoint, active public job search filtering, applicant summaries, and version tracking. Make sure closed jobs instantly reject any new applications.
```

### Relevant AI response

```text
Implemented transient in-memory application service:
- Created in-memory data store holding application records linked to job IDs, candidate IDs, and immutable resume version references.
- Implemented POST /api/jobs/:jobId/apply with validation ensuring:
  1. Job exists and status is active (returns 400 if job is closed).
  2. Candidate has not already applied (prevents duplicate applications).
- Implemented public active job search endpoint excluding closed postings.
- Generated applicant summary DTOs for recruiter review endpoints.
```

### AI-suggested content

- In-memory Map-based storage abstraction with clean interfaces for future database swapping.
- Validation guard rejecting applications to closed job postings with explanatory error messages.

### Validation

- Unit tests for application submission verifying active job acceptance and closed job rejection.
- Duplicate submission test asserting appropriate error code returned.

### Decision

Accepted

### Reflection

The in-memory abstraction unblocked frontend and recruiter workflow progress without pretending durable persistence existed. Writing it against clean interfaces will make future database migration straightforward.

---

## Entry AI-008

**Task ID/Title:** #43 — Authenticated application-scoped resume access and download<br>
**Date:** 2026-10-18<br>
**Purpose of AI Use:** Secure resume file access by enforcing dual-context authorization (job ownership + application link) and preventing unauthorized byte leakage.<br>
**AI Tool:** AI assistant using Copilot SDK in VS Code<br>
**Related Issue/PR/File:** `server/routes/recruiter.ts`, `server/services/resumeStorage.ts`<br>
**Responsible Person:** Maliheh Sharafi<br>

### Complete prompt or chat link

```text
We need to lock down resume downloads. Can you make sure that resume access is strictly scoped?

Only the recruiter who owns the specific job posting should be able to download the resume version attached to that application, and candidates should only grab their own. If anyone else tries, throw a 404. Also, make sure submitted resumes can't be deleted.
```

### Relevant AI response

```text
Secured resume download endpoints with dual-context scoping:
- Implemented GET /api/recruiter/jobs/:jobId/applications/:appId/resume:
  - Verifies authenticated recruiter owns :jobId.
  - Verifies :appId belongs to :jobId.
  - Streams exact submitted resume version bytes.
- Implemented candidate access scoped strictly to own submitted applications.
- Configured 404 response for unrelated recruiters or candidates to conceal record existence.
- Flagged submitted resume versions as immutable, disabling deletion endpoints for submitted versions.
- Added dashboard download links pointing to authenticated stream endpoint.
```

### AI-suggested content

- Access control middleware verifying ownership chain (`recruiter -> job -> application -> resume_version`).
- Direct binary streaming handler returning exact byte payloads with verified Content-Type headers.

### Validation

- End-to-end integration test: Recruiter R and Candidate C registered; R posts job, C uploads PDF and applies; R downloads exact byte match; Recruiter S attempts download and receives 404.
- Ran `npm test` across workspaces (server: 27/27 passed; client: 9/9 passed).

### Decision

Accepted

### Reflection

Relying on opaque resume IDs alone is a known security vulnerability. Scoping authorization to the job-application relationship guaranteed proper multi-tenant isolation.

---

## Entry AI-009

**Task ID/Title:** #43 — End-to-end test suite execution and production build verification<br>
**Date:** 2026-10-18<br>
**Purpose of AI Use:** Execute comprehensive end-to-end integration tests, type-checks, and production bundle builds across both workspaces.<br>
**AI Tool:** AI assistant using Copilot SDK in VS Code<br>
**Related Issue/PR/File:** Full repository workspace; test suites; build configurations<br>
**Responsible Person:** Maliheh Sharafi<br>

### Complete prompt or chat link

```text
Time to check our work! Can you run a full end-to-end test pass across both the server and client workspaces?

Test registering users, posting jobs, uploading fake PDFs, submitting applications, checking download bytes, and verifying unauthorized access attempts. Also run the production build and git diff check, and let me know if everything passes cleanly.
```

### Relevant AI response

```text
Executed test and build pipeline:
1. Server Tests: 27/27 test cases passed across 4 suites (auth, recruiter routes, application store, resume scoping).
2. Client Tests: 9/9 test cases passed across 3 suites (Auth, RecruiterDashboard, App shell).
3. Type Check & Build:
   - Server build: clean compilation.
   - Client build: Vite production build succeeded without TypeScript errors.
4. Git Health: git diff --check reported zero whitespace or formatting errors.
```

### AI-suggested content

- Combined npm test commands and build validation checks.
- Clean diff verification confirming absence of unresolved merge artifacts.

### Validation

- Server test output: `27 passed, 27 total`.
- Client test output: `9 passed, 9 total`.
- Build output: `✓ built in 420ms` with exit code 0.
- `git diff --check`: returned clean status.

### Decision

Accepted

### Reflection

Autonomous execution of the full verification cycle ensured that all modular changes from logs AI-001 through AI-008 functioned together without subtle regressions or bundle issues.

---

## Entry AI-010

**Task ID/Title:** #43 — Sprint 2 completion review, limitation documentation & status reporting<br>
**Date:** 2026-10-18<br>
**Purpose of AI Use:** Synthesize Sprint 2 deliverables, clearly document in-memory persistence limits, and prepare truthful status documentation.<br>
**AI Tool:** AI assistant using Copilot SDK in VS Code<br>
**Related Issue/PR/File:** Issue #43; tracker #38; Sprint 2 documentation<br>
**Responsible Person:** Maliheh Sharafi<br>

### Complete prompt or chat link

```text
Let's wrap up Sprint 2 for issue #43 with a quick reality check. Document all our current limitations—like the fact that the application and resume stores are just in-memory right now and wipe on server restart.

Since GitHub MCP tools are read-only here, skip any board updates and give me a clean, transparent summary of what we accomplished, what's left for the team to review, and where we stand.
```

### Relevant AI response

```text
Sprint 2 Deliverable Summary:
- Completed: Recruiter job creation, editing, closing, ownership validation, role-restricted dashboard, registration role selection, in-memory application submission, and scoped resume download.
- Limitations Explicitly Documented:
  - Application and resume stores are in-memory; state resets upon server restart.
  - Database schema persistence for applications remains deferred to Sprint 3.
  - Candidate-facing job application UI is minimal/starter.
- Repository Status: GitHub MCP tools were read-only; no automated issue closing or project card moves were performed. Changes remain on branch ready for teammate review.
```

### AI-suggested content

- Transparent summary of delivered functionality versus deferred database persistence.
- Recommendation to maintain issue #43 in review status rather than prematurely marking Done.

### Validation

- Verified documentation accurately matches the implemented codebase and test boundaries.
- Confirmed issue #43 remains open awaiting peer review and acceptance.

### Decision

Modified

### Reflection

Refusing to claim full completion when database persistence and peer review remain pending upholds academic and professional integrity. The AI assisted effectively in documenting clear boundaries.

---

## Entry AI-011

**Task ID/Title:** #43 / #78 — Recruiter persistence integration, acceptance evidence, and review handoff
**Date:** 2026-10-25
**Purpose of AI Use:** Continue the existing recruiter branch, integrate shared PostgreSQL-backed services, execute the agreed acceptance checks, and update the project records without claiming peer acceptance or unreported hours.
**AI Tool:** AI assistant using Copilot SDK in VS Code
**Related Issue/PR/File:** #43, #78, #54, #55, #68, #69; recruiter implementation and acceptance report
**Responsible Person:** Maliheh Sharafi

### Complete prompt or chat link

```text
Finish the remaining integration of my recruiter feature as Maliheh in https://github.com/madmalli05/SOEN341-Randoms, issue #43 and existing PR #78.

Inspect current main, PR #78, merged foundation PR #81, issues #38/#42/#43, the foundation handoff and Tudor’s PR #79. Continue my existing recruiter branch and preserve the implemented UI/tests.

Remaining work:
1. Bring current main into my branch and resolve PR #78’s conflicts carefully, preserving the database foundation, authentication behavior and Ahmad’s resume layout fix.
2. Replace the branch’s separate/local auth and in-memory job/application stores with the shared database-backed AuthStore, JobRepository and ApplicationRepository. Verify posting/application data survives restart.
3. Remove public recruiter-role/company assignment from signup. Public registration must remain job-seeker-only; recruiter role/company comes from the controlled seeded account and server session.
4. Retain recruiter-owned posting create/edit/close and validated fields. Confirm newly active postings appear through the shared jobs API and closed postings cannot receive new applications.
5. Connect applicant listing and status controls to Soudabeh’s shared application service. Use the five agreed statuses and persisted history.
6. Restrict applicant details and submitted resume access to the recruiter owning the posting. Retrieve the exact submitted resume version even after candidate replacement/removal; deny unrelated recruiters.
7. Coordinate App.tsx/navigation with Tudor and avoid introducing a competing app shell.
8. Run PostgreSQL-backed authorization, validation, persistence and session regression tests; verify the browser workflow. Execute and document #54/#55/#68/#69 for delivered scope, identifying any explicitly deferred recruiter polish.

Update the existing PR description and request Amal’s review again after integration. Update my genuine AI log and PDF, contribution record and only supplied human hours. Keep #43 open until the remaining agreed scope, acceptance and review are complete. Do not self-merge. Return the updated PR, exact checks and remaining blockers.
```

### Relevant AI response (summary of completed actions and current state)

```text
Integrated current main and preserved the existing application shell and resume layout while reconciling the recruiter routes with shared PostgreSQL-backed authentication, jobs, and application services. Public registration now creates job-seeker accounts only; recruiter role/company assignment remains trusted-server controlled. Recruiter-owned posting controls, validated fields, the five shared application statuses, persistent status history, and owner-only applicant and submitted-resume access are retained.

PostgreSQL-backed server tests passed (7 suites / 53 tests), client tests passed (6 suites / 35 tests), and server/client builds passed. The browser smoke test created a posting as the seeded recruiter and observed it through GET /api/jobs; the temporary test posting was removed afterward. The #54/#55/#68/#69 execution report records this scope and the limited browser test honestly.

The existing PR description was updated using the repository template, and review was re-requested from @Magnolias-ui, the proposed reviewer recorded on #43. No review or approval is claimed. Issue #43 and PR #78 remain open for independent QA, peer review, and acceptance. Applicant search/sort/pagination, bulk status actions, analytics/notifications, and broader dashboard polish remain deferred. No human hours were supplied or recorded.
```

### AI-suggested content

- Record test evidence with the exact implementation commit, PostgreSQL test environment, and actual test counts.
- Keep the acceptance issues and parent issue open until independent QA and review are complete.
- Identify deferred dashboard polish without presenting it as delivered scope.
- Do not infer or fabricate human hours.

### Validation

- PostgreSQL-backed `npm test`: server 7/7 suites, 53/53 tests; client 6/6 suites, 35/35 tests.
- `npm run build`: passed for server and client.
- `git diff --check`: passed.
- Browser smoke: seeded recruiter created an active posting and it appeared in the shared `GET /api/jobs` response; the exact temporary posting was removed.
- Acceptance evidence is recorded in `docs/sprint-2/RECRUITER_ACCEPTANCE_RESULTS.md`.

### Decision

Accepted

### Reflection

The integration replaces the earlier in-memory limitation with database-backed services and records durable restart behavior, exact resume-version authorization, and the agreed acceptance checks. Automated checks and a limited browser smoke do not replace independent QA or teammate review, so #43 and PR #78 remain open. Human hours were not supplied, so none were inferred.
