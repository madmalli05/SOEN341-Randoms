# Ahmad Malli — Sprint 2 AI log

## 2026-10-01: registration/login and local demo setup

Tool: OpenAI Codex, in the ongoing CareerConnect conversation.

### Actual user prompt

> I low-key have no idea how to start the app, where to run it, how to see it. Generally no idea. Can you guide me to do that here on my laptop, so I can show it to the TA? And let's complete registration and log in as well. That's okay we can do it

### Relevant actual AI response excerpt

> Registration and login are implemented on the server, and profile/resume access now requires a signed-in account. I’m connecting the login screen and testing that one user cannot access another user’s records.
>
> Accounts will survive an app restart. Profile edits and resume records still use the existing temporary demo storage; I’ll make that limitation clear in the demo instructions.

### AI-produced work

Registration and login/logout APIs and React forms; salted password hashing; HttpOnly cookie sessions; account-scoped profile/resume access; local account persistence; automated tests; Mac startup/demo instructions. See this branch's commit and PR for the exact generated changes. Related stories: #1 and #2.

### Validation and boundaries

Agent validation: 19 server tests and 4 client tests pass, including existing profile/resume regressions plus auth flow, isolation, duplicate/invalid input, password persistence, logout, form submission and session restoration. Server and client production builds pass. Validation will also run in GitHub Actions on the PR.

Human review and the actual laptop/TA demo have not been performed by the AI and are not claimed here. Ahmad and reviewers should record their real outcomes after running the demo. No historical AI conversation or teammate contribution was fabricated. Existing resume file retention and temporary profile storage limitations remain documented.


## 2026-10-20: continue issue #39 without duplicating PR #77

Tool: OpenAI Codex in this CareerConnect chat. This entry records this session only; prior entries are preserved without reconstructing missing conversations.

### Exact user prompt

> In this existing CareerConnect project chat, finish my assigned Sprint 2 work in the current repository: https://github.com/madmalli05/SOEN341-Randoms — issue #39, “Sprint 2 — Ahmad: persistent profile and complete resume management.” First inspect the current repo/branch, issue #39, shared tracker #38, Sprint 2 plan/contract in PR #76, and relevant tests. Use current code and issue details as truth; do not duplicate existing work or rewrite authentication/Prisma architecture.
>
> Implement persistent job-seeker profile editing and resume management within the assigned scope. Preserve owner-only access, persistence, file type/size validation and immutable resume versions where required by the existing plan. Add meaningful tests and update relevant docs. Work on a branch and prepare a PR linked to #39; do not merge your own PR. Request review from David.
>
> Update only truthful evidence: record my actual contribution/time only if I provide it, link changed files/PR/tests, and update my own board card. Do not claim tests passed unless you ran them. Do not mark the issue Done/close it before review, merge, and acceptance criteria are actually satisfied. Do not fabricate contribution or AI logs. Prepare my genuine AI usage log and PDF from this chat only if the repo’s instructions/templates support it.
>
> The existing Sprint 2 milestone is “Sprint 2 — Core Features & Deliverables” (due Oct 26, 2026). Do not create another milestone. If you cannot edit GitHub, tell me exact clicks: open issue #39 → right sidebar “Milestone” → select that milestone only if missing. Then open https://github.com/users/madmalli05/projects/1, find/add SOEN341-Randoms #39, and move its card to In Progress or Done only when factually justified. Return branch/PR, files changed, commands and actual test results, board/milestone status, and any blockers.

### Relevant actual AI output

> Ahmad’s implementation already exists in PR #77, with David requested as reviewer. I’ll continue from that branch to avoid duplicating it. The live `main` still has no Prisma foundation, so database integration remains a dependency; I’m checking the existing implementation and rerunning its tests.

### Generated changes and agent decisions

Continued existing branch feature/sprint-2-ahmad-profile-resume, based on remote 68b852c. Added owner-protected inline PDF viewing, private/no-store download responses and nosniff. Strengthened restart tests with a new disk-backed AuthStore and fresh login; checked original bytes after invalid/oversized replacement. Refreshed local adapter state before synchronous mutations and tested overlapping store instances to prevent lost commits. Updated storage/integration documentation. No auth or Prisma schema rewrite.

### Validation actually performed by the agent

Linux, Node v24.19.0, npm 11.9.0. Installed with npm ci --ignore-scripts. Ran npm test: 28 server and 5 client tests passed. Ran npm run build: server TypeScript and client TypeScript/Vite passed. Ran git diff --check. Source changes are linked through PR #77. These are automated feature-branch checks, not human validation or integrated acceptance approval. GitHub CI for prior remote 68b852c succeeded; the new commit requires its own CI.

### Boundaries and reflection

The agent adopted small changes to the existing implementation and rejected duplicating the PR or independently inventing Haroune's schema. Durable local storage is temporary pending #40. Recruiter access to submitted archived versions requires #42/application authorization integration. No human review, browser rehearsal, hours, or independent checks by Ahmad are claimed. Issue #39 and acceptance issues remain open; final QA is pending. Ahmad should add his own actual review, modifications, and time when supplied.

## 2026-10-25: verify PostgreSQL integration and submitted resume access

Tool: OpenAI Codex in this CareerConnect conversation. This entry records the current agent session; earlier entries remain historical. Related task #39, acceptance #50-#53, follow-up branch `fix/issue-39-postgres-acceptance`.

### Exact user prompt

> Finish my remaining Sprint 2 work as Ahmad in [https://github.com/madmalli05/SOEN341-Randoms](https://github.com/madmalli05/SOEN341-Randoms), issue #39.
>
> First inspect current main, my existing branches, issues #38/#39, merged PRs #77/#80/#81, and docs/sprint-2/HAROUNE_FOUNDATION_HANDOFF.md. Read the proposed plan/API contract from PR #76 if still unmerged. Preserve existing local changes and completed work.
>
> My profile/resume implementation and layout fix are already merged. Haroune’s foundation already connects createUserStore profile/resume metadata to PostgreSQL while retaining filesystem file storage. Verify this integration instead of rebuilding it.
>
> Remaining work:
>
> 1. Verify profile edits, resume metadata and file access survive an actual server restart using PostgreSQL.
> 2. Verify PDF/DOCX uploads, the 5 MiB limit, owner-only access, view/download, replacement and removal. Failed replacement must preserve the previous file; successful replacement must retain the stable resume ID.
> 3. Coordinate the application integration with Soudabeh and Maliheh: applications must keep their submitted immutable resumeVersionId. Replacing or removing a resume from the candidate library must not change or destroy the version attached to an existing application. Authorized recruiters must retrieve that exact version, while unrelated accounts are denied.
> 4. Add or repair meaningful tests for any gaps. Preserve PR #80’s layout fix and check the profile/resume UI in the browser.
> 5. Execute and document applicable acceptance cases #50–#53 against an identified commit. Clearly mark any application-dependent checks blocked until the relevant feature is available.
> 6. Update outdated profile/storage documentation and issue #39 with the actual database integration status.
> 7. Coordinate resolution of my planning PR #76 with Tudor, retaining the current database contract.
>
> Work on a follow-up branch and prepare an issue-linked PR if changes are required. Request David’s review unless the team explicitly assigns another reviewer; do not merge my own PR. Update my genuine AI log and matching PDF, contribution evidence, and only human hours I supply. Keep #39 open until remaining acceptance and review requirements are satisfied. Finish with changes, executed checks, blockers and PR links.

Follow-up user instruction: “Continue this chat”.

### Relevant actual AI response excerpts

> The code fixes and PostgreSQL restart checks are complete. I’m finishing the acceptance record and AI-log PDF, then I’ll open the follow-up PR, request David’s review, and update the team’s handoff. The browser check remains blocked because the available browsers couldn’t reach the running app.

> The missing integration was recruiter file access: applications already retained the submitted version ID, but recruiters couldn’t retrieve its bytes. The fix grants access only to that exact submitted version for the posting’s owner. All 49 server tests, 21 client tests, and both builds passed, including replacement, removal, and actual server restarts.

### Generated work and decisions

Inspected current main `a83e6079bddbc1b45580817fff7c62d5603d9f78`, historical branches/PRs, issues and handoff. Preserved the original checkout and used a separate source snapshot. Verified Haroune's PostgreSQL integration instead of rebuilding it. Added `getSubmittedVersion` and a content-route fallback requiring current recruiter role, posting ownership and an application referencing that exact version. Kept owner/library-only `getVersion` for application eligibility. No auth/schema rewrite and no changes to PR #80's CSS.

Added real Node process shutdown/restart coverage, exact submitted-version authorization tests and stronger two-user profile isolation checks. Fixed server test startup so Jest itself loads the root `.env`; the migration subprocess's environment does not propagate to its parent. A preliminary test-only environment-loading approach did not fix Jest's first isolated context and was reverted before the final solution. Existing test env source is unchanged.

Updated profile/storage documentation, acceptance evidence, teammate handoff and contribution evidence. Reconciled planning PR #76 with current main at `16c1caee8837f75ca0ba04221c34a15d2a27271d`, preserving the current database/application contract and distinguishing pending recruiter functionality. GitHub reported #76 mergeable afterward; no approval or merge is claimed.

### Agent validation actually performed

Tested code commit `0bebfb91ea811e4254c8e0043c79b3d314eb2acb`. Linux, Node v24.22.1, npm 11.9.0, real native PostgreSQL 17.6. Installed dependencies, generated Prisma client and applied committed migrations to disposable databases. The normal tsx seed CLI failed on runner Unix IPC permissions; `node --import tsx server/prisma/seed.ts` executed the same seed source successfully. Docker was unavailable. A runner-only UID/file-owner preload shim allowed PostgreSQL to run in the single-UID sandbox; no such shim was added to project code or a user's system.

The submitted-version regression first failed with recruiter 404, then passed after the authorization fix. Final `npm test` with the parent `TEST_DATABASE_URL` unset verified `.env` startup and passed 49 server tests across 8 suites plus 21 client tests across 5 suites. `npm run build` passed both workspaces; `git diff --check` passed. Process tests stop/restart actual API child processes, reauthenticate and compare profile fields, metadata and PDF/DOCX bytes against PostgreSQL and retained files. See `docs/sprint-2/AHMAD_PROFILE_ACCEPTANCE.md` and its saved command output for scope and case mapping.

### Boundaries and reflection

The agent adopted a separate read-only submitted-version lookup to avoid weakening candidate-library eligibility. Existing applications retain their original reference even after library replacement/removal. MIME/size fixtures prove the current contract and byte storage, not real document rendering or content scanning. The app started, but both browser environments could not reach its localhost port; browser/layout/manual acceptance remains blocked. Recruiter dashboard integration still depends on PR #78. Peer review, merged-revision QA and human reflection are outstanding.

No teammate approval, human testing, meeting attendance or human hours are invented. Ahmad has not supplied hours or his own reflection for this session. Issue #39 remains open, and the follow-up must be reviewed and merged by another teammate. This PDF is generated from this complete Markdown log, including its historical entries.


## 2026-10-25 follow-up: rebase after recruiter workflow merged

This addendum records a later repository change and the resulting correction to the earlier entry above. Maliheh merged PR #78 into main at `ff5ecefb56532540fb5788a2769dec21a0664b6c` after the first #84 implementation and tests. Her merged code already authorizes the posting's recruiter to retrieve the exact submitted archived resume version, with recruiter integration coverage. The first #84 draft had separately added the same behavior. After inspecting current main, I rebased #84 and removed the duplicate `getSubmittedVersion` store method, route fallback and standalone submitted-resume test. No recruiter authorization change from my branch remains in the rebased code. This preserves clear ownership and avoids duplicate paths.

The updated code commit is `81ca579118b9e7dbbed75f32a21dd68cb905d37e`, directly based on merged main. Retained work: an actual Node API process restart test for profile edits, PDF/DOCX metadata and bytes, immutable submitted-version retention after candidate replacement/removal, and the Jest `.env` startup fix. The relevant recruiter route now comes from merged #78. No schema/auth rewrite or layout CSS change.

On the rebased code, the final test command loaded `.env` in the Jest process with `TEST_DATABASE_URL` unset in the parent shell. Actual PostgreSQL 17.6: 8 server suites / 54 tests and 6 client suites / 35 tests passed. Both builds and `git diff --check` passed. Full output and caveats are in `docs/sprint-2/AHMAD_PROFILE_ACCEPTANCE.md` and `docs/sprint-2/evidence/ahmad-2026-10-25-checks.txt`. The database was disposable and the runner used its external test-only UID shim because Docker was unavailable.

Manual browser acceptance remains unperformed: the available browser sessions could not reach localhost. Merged #78 includes a limited smoke test and CI, not full independent browser review. Peer review of #84, human acceptance, Ahmad's own reflection and actual human hours remain outstanding. Nothing is claimed for human time.
