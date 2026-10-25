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
