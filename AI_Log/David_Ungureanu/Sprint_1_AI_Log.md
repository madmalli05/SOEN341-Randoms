# Sprint 1 AI Usage Log

**Team member:** David Ungureanu  
**Role:** Repository/Review Coordinator & QA Lead (technical QA and demo verification)  
**Sprint:** 1  
**Project:** CareerConnect (github.com/madmalli05/SOEN341-Randoms)  
**AI tool:** Claude (Anthropic), claude.ai, two conversations (Chat 1 and Chat 2)  
**Period covered:** September 24 and 27, 2026

The appendices keep the essential exchanges verbatim; less important exchanges are omitted or summarized where marked. The PDF version of this log is `Sprint_1_AI_Log.pdf` in this folder.


## AI usage log entries

| Entry | Task | Chat | Date, time | Related |
|---|---|---|---|---|
| AI-001 | Understand Sprint 1, my role and a first plan; initial repository setup (later abandoned) | Chat 1 | Sep 24, 09:07–10:42 | Sprint 1 spec, role |
| AI-002 | Adapt QA work to the team repository: draft CI workflow, test strategy and tests README; check CI commands on the profile/resume branch | Chat 1 | Sep 24, 11:38–11:45 | Issue #23, commits ef906b6, 3ed72f5 |
| AI-003 | Plan today's priorities and the steps to publish #23 | Chat 2 | Sep 24, ≈13:20–14:20 | Issues #23, #24, #25 |
| AI-004 | Commit, push and open the pull request for #23; fill the PR template | Chat 1 | Sep 24, 14:23–15:31 | Issue #23, branch chore/issue-23-ci-checks, commits ef906b6, 3ed72f5, ae4a2e4 |
| AI-005 | Check this AI log against the course's AI usage rules and compile it | Chat 1 | Sep 24, 15:33–15:45 | This document |
| AI-006 | Finish my QA deliverables: regression tests, test strategy correction, final demo verification, contribution record, Markdown log | Chat 1 | Sep 27, 20:34–21:30 | Issues #1–#4, #21, #24; my QA PR |


> Chat 1 and Chat 2 are two separate conversations with Claude (Anthropic) on claude.ai. The appendices contain the essential prompts and responses verbatim.

## AI-001 · Understand Sprint 1 and my role; initial repository setup
**Date:** 2026-09-24

**Purpose of AI Use:** Requirements analysis, project planning and task allocation, research (explanations of Git/GitHub concepts).

**AI Tool:** Claude (Anthropic), claude.ai (Chat 1)

**Related Issue/PR/File:** Sprint 1 specification; my role (Repository/Review Coordinator & QA Lead)

**Responsible Person:** David Ungureanu

**Chat link or prompt/response:** Essential excerpts in Appendix A.1 and A.2 (Chat 1).

**AI-suggested content:** A summary of the Sprint 1 deliverables and rubric; a description of my role (test strategy, PR template, branch protection, CI, acceptance-criteria checks, deployment, demo prep); a time-boxed plan for the day. When I said no repository existed, it proposed creating one and generated a starter pack (README, PR template, CI workflow, test strategy, folder skeleton) and explained each file (.gitignore, .gitkeep, docs/, PR template).

**Validation:** Compared the summary with the Sprint 1 specification (deliverables table and rubric). Pushed the starter pack to a test repository and confirmed the push succeeded. Checked with the team, which showed that a team repository already existed.

**Decision:** Modified / partially rejected. The understanding of the sprint and of my role was kept. The separate repository and starter pack were abandoned once I learned the team repository already existed.


## AI-002 · Draft the CI workflow and test strategy for the team repository
**Date:** 2026-09-24

**Purpose of AI Use:** Code generation (CI configuration), test planning, documentation writing, review of the existing repository.

**AI Tool:** Claude (Anthropic), claude.ai (Chat 1), with read/write access to my local clone of the team repository

**Related Issue/PR/File:** Issue #23 (TASK-08); .github/workflows/ci.yml, docs/process/TEST_STRATEGY.md, tests/README.md, AI_Log/David_Ungureanu/Sprint_1_AI_Log.md

**Responsible Person:** David Ungureanu

**Chat link or prompt/response:** Essential excerpts in Appendix A.3 (Chat 1); generated workflow in Appendix C.

**AI-suggested content:** Claude read the team repository (README, CONTRIBUTING.md, TEAM_PROCESS.md, Definition of Done, WORK_PLAN.md, the profile/resume branch) and found that Issue #23 (CI) and a test strategy were missing. It wrote a GitHub Actions workflow matching the repo's npm workspaces (npm ci, npm test, npm run build; skipped with a notice while main has no package.json), a test strategy tied to US-01 to US-04 and the profile/resume tests, an updated tests/README.md, and my AI log file copied from the team template.

**Validation:** Claude exported feature/sprint-1-ahmad-profile-resume to a temporary folder and ran npm ci (succeeded), npm test (6/6 passed: 5 server, 1 client) and npm run build (succeeded), and parsed ci.yml as valid YAML.

**Decision:** Modified before use. The starter-pack versions from AI-001 were not reused; the files were rewritten to fit the team's existing structure, naming (AI_Log/First_Last) and PR template. Note: a read-only inspection left an empty .git/index.lock in my clone, which I deleted before committing.


## AI-003 · Plan today's priorities and the steps to publish #23
**Date:** 2026-09-24

**Purpose of AI Use:** Project planning and task allocation.

**AI Tool:** Claude (Anthropic), claude.ai (Chat 2), with read-only access to my local clone

**Related Issue/PR/File:** Issues #23, #24, #25; CONTRIBUTING.md, FEATURES_AND_SCOPE.md

**Responsible Person:** David Ungureanu

**Chat link or prompt/response:** A0 and A2 in Appendix B (Chat 2).

**AI-suggested content:** A reading of the rubric and my role; gaps in the repository (AI_Log folders, meeting minutes, lock file); a priority list for today (publish #23, reviews and merging, demo dry run, TA access, message the sprint coordinator about gaps); step-by-step git commands and a PR description draft.

**Validation:** Compared the priority list with the Sprint 1 specification, the team's WORK_PLAN.md and my role. Checked the repository state it described (lock file, pending files) against git status on my machine.

**Decision:** Modified. I followed priority 1 (publish #23) but used the git steps from Chat 1 (AI-004), so A2's branch name (chore/issue-23-ci-test-strategy), its change to node-version 22 and filling in the AI log before committing were not applied. Note: my setup message (A0) said the PR was already open. That was inaccurate: the text came from a context prompt drafted by Claude in Chat 1, and no PR existed yet.


## AI-004 · Commit, push and open the pull request for #23
**Date:** 2026-09-24

**Purpose of AI Use:** Process guidance (Git/GitHub), debugging, documentation (PR description).

**AI Tool:** Claude (Anthropic), claude.ai (Chat 1)

**Related Issue/PR/File:** Issue #23; branch chore/issue-23-ci-checks; commits ef906b6, 3ed72f5, ae4a2e4

**Responsible Person:** David Ungureanu

**Chat link or prompt/response:** Essential excerpts in Appendix A.4 to A.6 (Chat 1).

**AI-suggested content:** A step-by-step checklist (remove the lock file, check status, create a branch following CONTRIBUTING.md, three focused commits, push, open the PR); a fix when the first command failed because the terminal was in the wrong folder; a filled-in PR description; guidance for the PR sidebar; and advice not to merge my own PR before a teammate's review.

**Validation:** Each step was checked against real terminal output (git status, commit hashes, git log, push result) and against GitHub's comparison page ("Able to merge", 3 commits, 4 files).

**Decision:** Modified. The AI disclosure line in the PR was changed from "recorded in the AI log" to "log entry to be added before sprint submission", because the log was still the blank template at that point. I did not merge the PR myself, following CONTRIBUTING.md and TEAM_PROCESS.md.


## AI-005 · Check the AI log against the course rules and compile it
**Date:** 2026-09-24

**Purpose of AI Use:** Review and documentation.

**AI Tool:** Claude (Anthropic), claude.ai (Chat 1)

**Related Issue/PR/File:** AI_Log/David_Ungureanu/ (this document)

**Responsible Person:** David Ungureanu

**Chat link or prompt/response:** Prompt in Appendix A.7 (Chat 1).

**AI-suggested content:** A review of my first log excerpt against the Sprint 1 AI usage rules. It found missing interactions (the drafting of the CI files, Chat 2's A1), missing entry fields, statements that did not match what happened, and validation that had been done by the AI rather than by me. It then compiled this document: entries AI-001 to AI-005 with factual fields filled in, and appendices with the essential excerpts.

**Validation:** Checked the document against the specification's "What Must Be Logged", "Evidence of AI Interaction" and "Required Log Entry Format" sections.

## AI-006 · Finish my Sprint 1 QA deliverables
**Date:** 2026-09-27, 20:34–21:30

**Purpose of AI Use:** Code generation (regression tests), test execution, documentation writing, planning.

**AI Tool:** Claude (Anthropic), claude.ai (Chat 1), with read/write access to my local clone and a separate Linux VM for running tests

**Related Issue/PR/File:** Issues #1–#4, #21, #24; server/test/resume-upload-limits.test.ts, docs/process/TEST_STRATEGY.md, docs/sprint-1/FINAL_DEMO_VERIFICATION.md, docs/contributions/David_Ungureanu_Sprint1.md, AI_Log/David_Ungureanu/

**Responsible Person:** David Ungureanu

**Chat link or prompt/response:** Appendix A.8 (Chat 1).

**AI-suggested content:** A step-by-step plan to finish my deliverables; templates for the verification report and contribution record; a Markdown version of this log. A read-only check of my clone showed that the regression tests and the test-strategy correction were not yet in the repository, that registration/login were absent on main, and that there were no application-code changes since Amal's tested SHA. Claude then wrote eight regression tests (server/test/resume-upload-limits.test.ts), corrected TEST_STRATEGY.md (branch protection "not verified", registration/login not implemented, coverage table), walked me through ten browser checks, filled FINAL_DEMO_VERIFICATION.md from my reported observations, and drafted my contribution record. At my request, it added this entry to my existing log (AI-001 to AI-005).

**Validation:** Claude ran the suite on a separate copy (Linux, Node v22.23.2): 13/13 server and 1/1 client tests passed and the build succeeded. I ran npm test myself on Windows 11 (Node v24.14.1): all tests passed. I performed the ten browser checks myself in Chrome 153 on commit 3ca5ff3; all passed, and registration/login were absent. I compared my results with Amal's report (PR #33). The CI run for 3ca5ff3 ran install, test and build.

**Decision:** Accepted after my own test run and review. The verification report's results are my own browser observations; the exact wording of the two upload error messages was not recorded.


---

## Appendix A · Chat 1 (essential excerpts)

> Verbatim excerpts. Omitted messages are marked; the full conversation is Chat 1. Tool actions Claude took are described in brackets.

### A.1 · Understanding Sprint 1 and my role (AI-001)


**David (student)**

hey claude, i need you to carefully read this pdf document and explain the general idea of deliverable sprint 1. keep in mind these important elements:

The deliverable will be completed by me and the rest of my team (in total with me 6 teammates)

My part is as follows (i want extra information on my part please and a rough order of tasks i need to complete)

Today (in about 9 and a half hours) i have to at least come up with minimum work to be able to present a rough idea of the start of the sprint to a TA

Heres a part of our chats relevant to the tasks:

```
1. So how are we going to do this sprint?
Should we decide on the tech stack, finalize the 15+ user stories (everyone suggests 2-3 original ones), and then split up responsibilities?
Anyone has any suggestions?
2. harouneyoucef — Yesterday at 10:49 AM
The sprint should be done for Thursday?
3. Yes lets split them and everyone do theirs
4. Malih — Yesterday at 10:55 AM
I think there needs to be a general demo on Thursday but final submission is on the 28th.
5. Malih — Yesterday at 11:52 AM
Since our demo is tomorrow, let's finalize the tech stack and start working.

Proposed Tech Stack
React + TypeScript
Node.js + Express
PostgreSQL + Prisma
Jest
React Testing Library
Supertest
GitHub + GitHub Actions
Vercel + Render
Gemini API

Unless anyone has objections, let's proceed with this stack. If you prefer a different technology, please suggest an alternative as soon as possible so we can decide and start working.
6. Tasks / Roles
• Registration/Login (Frontend + Backend Developer)
• Profile Management/Resume Upload (Frontend + Backend Developer)
• 15 User Stories, priorities, estimates, and task breakdowns (Requirements & Planning Coordinator) ← I'll take this
• Project Board, sprint planning documents, risks, workflow rules, and meeting minutes (Sprint Coordinator)
• Deployment, testing/review evidence, acceptance criteria checks, and demo prep (Repository/Review Coordinator & QA Lead)

Please claim one of the remaining tasks or suggest adjustments ASAP so we can get started.
7. harouneyoucef — Yesterday at 12:01 PM
Registration/Login (Frontend + Backend Developer), I take this part
8. we need to code all this for tommorow?
9. Malih — Yesterday at 12:06 PM
I think just a small prototype is fine for now. as long as it works on your laptop and you can show it.
basic feature demo is only 1/15 marks.
10. Ahmad Malli — Yesterday at 12:10 PM
Ill take profile management and resume upload
11. harouneyoucef — Yesterday at 12:11 PM
I mean we can just say that this is what we intend to do without coding it yet, like making a drawing of what we intend to do or a diagram
12. tudor3808 — Yesterday at 4:36 PM
I'll take the sprint coordinator role
13. Also I'm not sure I understood properly is it due tomorrow or next monday
14. Malih — Yesterday at 4:53 PM
the submission is Monday 12AM.
this is what it says for the lab
Sprint 1 Lab Monitoring
Teams will meet weekly with their TA. Students must demonstrate repository activity, sprint planning
progress, meeting minutes, commits, pull requests, and implementation work. Teams must also
present evidence of GenAI usage including prompts, generated outputs, modifications, and validation
steps. Students should be able to explain both technical decisions and AI-assisted decisions.
I guess we will see tomorrow the level of work they require by the demo.
15. Ahmad Malli — Yesterday at 5:26 PM
Yep,ill prepare my part for tomorrow and send what i did here,itll be on github obv too
16. Ahmad Malli — Yesterday at 5:26 PM
Btw theres a new member so someone is gonna have to share one of these or maybe we structure it in a different way well see
17. I asked for her discord so we can add her
18. supitsdavid — Yesterday at 5:34 PM
I can be in charge of the project Board, sprint planning documents, risks, workflow rules as well as the meeting minutes
19. My bad I misread Tudor's text I just realized he called it before me so I'll take deployment, testing, etc
```

so to summeriza claude i got this part:
Deployment, testing/review evidence, acceptance criteria checks, and demo prep (Repository/Review Coordinator & QA Lead)


**Claude (AI response)**

Sprint 1 is basically **"prove your team is organized and has actually started."** Most of the grade comes from planning and process, not code. Here's the breakdown, then your part in detail.

### The general idea of Sprint 1

The TA wants to see four things:

1. **A working team setup.** GitHub repo, everyone added, a project board, and folders for docs, meeting minutes, AI logs and sprint deliverables.
2. **A plan.** At least 15 user stories as GitHub Issues with labels, tasks, assignees, priorities, effort estimates, risks and team capacity.
3. **A defined process.** Branching strategy, PR process, code review rules, Definition of Ready and Definition of Done.
4. **A small start on the product.** Two basic features demoed (login/registration and profile/resume upload).

Two things run across everything:

- **AI logging is mandatory for every person.** Each member needs a folder `AI_Log/<YourName>/` with a PDF per sprint documenting every AI use. **This conversation counts**, so log it.
- **AI stories vs team stories must stay separate.** One required log entry is asking an AI for 10 user stories. The team's own original stories go in a separate "Team-Generated User Stories and Features" section. That's Malih's area, but everyone's supposed to contribute 2–3 original stories.

**Deadlines:** today's lab is a progress check with the TA. The formal submission is a single document (cover page, README copy, GitHub link) due "Monday 12AM." Confirm with the team whether that means Sunday night at midnight or Monday night; people often misread it.

**What gets graded (/15):** User stories (3) and sprint planning (3) are the biggest pieces. The AI log is 2, task breakdown 1.5, and meeting minutes, organization and the demo are 1 each. Your role touches the demo, organization/presentation and the Definition of Done, and supports the repo setup.

### Your role: Repository/Review Coordinator & QA Lead

You're the person who makes the team's work **verifiable**. Tudor defines the workflow rules; you set up the tooling that enforces them and produces evidence the TA can see. Here's what each part means in practice.

**Testing**
- Write a short **test strategy**. Your stack gives you Jest for unit tests, React Testing Library for frontend components, and Supertest for backend API endpoints. Say what gets tested and when (e.g., "every PR must pass tests before merge").
- Set up the test configs, and write or help write the first tests for the login and profile features once Haroune and Ahmad push code.

**Review evidence**
- Add a **PR template** (`.github/pull_request_template.md`) with a checklist: linked issue, tests pass, acceptance criteria met, AI use logged.
- Turn on **branch protection** for `main`: no direct pushes, at least 1 approving review, CI must pass. This turns "we do code reviews" into something visible in GitHub, and PRs and reviews are exactly what the TA checks in the labs.

**CI with GitHub Actions**
- Add a workflow that installs dependencies and runs tests on every PR. The green checkmarks are strong evidence, and the project objective explicitly mentions continuous integration.

**Acceptance criteria checks**
- Make sure each user story Malih writes has testable acceptance criteria, ideally in Given/When/Then format. For example: "Given a registered user, when they enter a wrong password, then an error message is shown."
- Before an issue is closed, check the feature against its criteria. Work with Tudor so "acceptance criteria verified" is part of the **Definition of Done**.

**Deployment**
- The plan is Vercel for the React frontend and Render for the Express backend and Postgres. This is **not needed for today**; a local demo is fine. Aim to deploy before the Monday submission, or in Sprint 2 if the team agrees.

**Demo prep**
- Write a short demo script: who presents what, in what order, and on which laptop.
- Make sure the two features actually run on that machine before the lab.
- Have backups ready: screenshots or a short recording in case something breaks live.
- Have the AI log evidence ready to show, since the TA will ask about it.

### Rough order for today (~9.5 hours)

| # | Task | Time | Why now |
|---|---|---|---|
| 1 | Check with Tudor/Malih that the repo exists and you have admin access. Agree on folder structure (e.g., `/client`, `/server`, `/docs`, `/AI_Log`). | 20 min | Everything else depends on it |
| 2 | Create your `AI_Log/Dave/` folder and start logging this chat | 15 min | Easy, required, and the TA will ask |
| 3 | Add the PR template and set branch protection on `main` | 30–45 min | Quick, very visible evidence |
| 4 | Write `docs/qa/test-strategy.md` covering tools, what's tested, the "tests must pass to merge" rule, and your role | 1 hr | Gives you something concrete to present |
| 5 | Add a GitHub Actions workflow that runs `npm test`; a placeholder test is fine for now | 1–1.5 hr | A green CI run is impressive for Sprint 1 |
| 6 | Draft acceptance criteria for the two demo features (registration/login, profile/resume), then share with Malih so they go into the issues | 45 min | Links your role to the user stories |
| 7 | Send Tudor your additions to the Definition of Done (tests pass, reviewed by 1 person, AC verified, AI use logged) | 15 min | Keeps process docs consistent |
| 8 | Write a 1-page demo outline: order, speakers, what to show, backup plan | 45 min | You own demo prep |
| 9 | Test-run whatever Haroune and Ahmad have on the demo laptop, even if it's just a UI mockup | 30 min before lab | Avoids surprises |


With that done, you can tell the TA: "Here's our test strategy, CI runs on every PR, `main` is protected and needs a review, here are the acceptance criteria for our first two features, and deployment to Vercel/Render is planned before submission."

**After today, up to the submission:** write real tests for login and profile, deploy, verify both features against their acceptance criteria, screenshot CI runs and PR reviews as evidence, and finish your AI log PDF.

One suggestion: since the new member doesn't have a role yet, testing and deployment is the easiest part to split. You could offer them deployment, or writing the tests, and keep CI, reviews and the demo yourself.

If you tell me your folder structure (e.g., separate `client/` and `server/` folders), I can write the CI workflow file, PR template and test strategy doc for you right now so you can commit them before the lab.

> Omitted (in the full Chat 1 conversation): creating a separate repository and a starter pack (README, PR template, CI workflow, test strategy, folder skeleton), explanations of the files (.gitignore, docs/, .gitkeep, the PR template), and pushing the starter pack to a test repository.

### A.2 · The team already had a repository (AI-001)


**David (student)**

alright little update it turns out my teamates did create a repo so we have to scrap the work weve done


**Claude (AI response)**

Annoying, but you don't lose much. The **repo** gets scrapped, but almost none of the **work** does. The PR template, CI workflow, test strategy and `.gitignore` are all still your QA Lead deliverables. You just move them into your teammates' repo. It's actually better that way: you add them through a pull request, which shows the process in action.

### What to do

**1. Get access to their repo.** Ask for the link and an invite with Write access, or Admin if you'll handle branch protection, since that's your role.

**2. Look at what's already in it** before copying anything:
- Is there a README? Do they have `client/`/`server/` folders or some other structure? Is there already a `.gitignore` or `.github/` folder?
- Adapt to their structure; don't impose yours. If Haroune already set up `frontend/` and `backend/`, keep those names and update the paths in `ci.yml`.

**3. Clone it and make a branch:**
```
cd "C:\Users\David Ungureanu\Desktop"
git clone <their-repo-url>
cd <repo-folder>
git checkout -b qa/setup
```

**4. Copy in your files, only where they don't conflict:**
- `.github/pull_request_template.md` ✔
- `.github/workflows/ci.yml` ✔ (fix the folder names if theirs are different)
- `docs/qa/test-strategy.md` ✔
- `.gitignore`: copy it if they don't have one, otherwise merge in any missing lines
- `AI_Log/` and `docs/` folders: only if they don't already have a structure for these
- `README.md`: **don't overwrite theirs.** If theirs is thin, you could propose adding the missing sections the course requires in a separate PR.

**5. Commit, push and open a PR:**
```
git add .
git commit -m "Add PR template, CI workflow, test strategy"
git push -u origin qa/setup
```
Then click **Compare & pull request** on GitHub and ask a teammate to review it. After it's merged, set up branch protection on `main` in their repo.

**6. Clean up your repo** so nobody pushes to the wrong one. Go to **Settings → scroll to the bottom → Archive this repository** (or delete it), and delete the org too if you don't need it.

Tell me what their repo looks like, including the folder names and what's already there, and I'll tell you exactly what to copy and adjust the CI file to fit.

> Omitted (in the full Chat 1 conversation): how to give Claude access to the repository. Claude could not clone the private repository and asked David to connect his local clone to the chat instead.

### A.3 · Drafting the CI workflow and test strategy for the team repository (AI-002)


**David (student)**

heres the folder


**Claude (AI response)**

[Tool actions: Claude inspected the connected local clone (git log, branches, status) and read README.md, the PR template, tests/README.md, src/README.md, CONTRIBUTING.md, TEAM_PROCESS.md, DEFINITION_OF_DONE.md, WORK_PLAN.md, the decision log, SUBMISSION_CHECKLIST.md, the user story catalog, the AI log instructions, and the package and test configuration on feature/sprint-1-ahmad-profile-resume. One git status call left an empty .git/index.lock file behind.]

Their repo is far more developed than ours: docs, process, a PR template, and Ahmad's branch already has a working client/server with tests. Before writing anything that fits it, I'm checking that the CI commands actually pass on Ahmad's code.

[Tool actions: Claude exported feature/sprint-1-ahmad-profile-resume to a temporary folder outside the repository and ran npm ci (354 packages installed), npm test (server: 5 tests passed; client: 1 test passed) and npm run build (server compiled; client built with Vite, exit code 0).]

All 6 of Ahmad's tests pass and the build succeeds, so the CI commands are proven. Now I'm writing your files into the folder to match their conventions.

[Tool actions: Claude wrote .github/workflows/ci.yml (Appendix C), docs/process/TEST_STRATEGY.md and tests/README.md; copied AI_Log/TEMPLATE_Sprint_AI_Log.md to AI_Log/David_Ungureanu/Sprint_1_AI_Log.md; and checked that ci.yml parses as valid YAML (1 job, 6 steps).]

I added your QA work to your team's repo so it fits their structure. It's ready for you to commit, push and open as a PR.

**Their repo already covers a lot.** It has a PR template, Definition of Done, contributing rules, AI log conventions and 25 Issues, and Ahmad's branch has a working React + Express app. So none of our old files carry over. What was missing was exactly your part: **Issue #23, "Add continuous-integration checks"**, plus a test strategy.

### What I added to your folder

| File | What it is |
|---|---|
| `.github/workflows/ci.yml` | CI that installs, runs all tests and builds on every PR |
| `docs/process/TEST_STRATEGY.md` | Your test strategy, written around their stories US-01 to US-04 and Ahmad's actual tests |
| `tests/README.md` | Updated to point to where the tests actually live |
| `AI_Log/David_Ungureanu/Sprint_1_AI_Log.md` | Your AI log, copied from their template and named in their style |


I checked the CI commands against Ahmad's branch: `npm ci`, then `npm test` (**6/6 tests pass**), then `npm run build` (succeeds). On `main`, which has no app code yet, CI passes with a notice instead of failing.

### Your steps (VS Code terminal, inside `SOEN341-Randoms`)

**1. Delete a lock file I left behind first.** While inspecting the repo, I left an empty `.git\index.lock`. Until it's gone, Git will say "another git process is running":
```
Remove-Item .git\index.lock
```

**2. Create a branch using their naming rule, and commit only these files:**
```
git checkout -b chore/issue-23-ci-checks
git add .github/workflows/ci.yml docs/process/TEST_STRATEGY.md tests/README.md AI_Log/David_Ungureanu
git commit -m "Add CI workflow and test strategy (#23)"
git push -u origin chore/issue-23-ci-checks
```

**3. Open the PR on GitHub.** Fill in their template, including `Closes #23`, and tick "AI assistance used". Ask Ahmad or Maliheh to review it.

### After it's merged
- **Branch protection:** Ahmad owns the repo, so he (or anyone he makes Admin) has to require the **"Test and build"** check and 1 approval on `main`. Private repos on free personal accounts can't use branch protection. Ahmad can get GitHub Pro free through the GitHub Student Developer Pack.
- **Ahmad's PR gets tested automatically** once CI is on `main`. That's a good thing to show the TA.
- **Your name in the roles table:** `docs/process/TEAM_PROCESS.md` still lists "Testing and quality: TBD" and has Ahmad as provisional review coordinator. Sort that out with the team so your name is on your role.

Paste the output if anything errors.

### A.4 · Committing and pushing (AI-004)


**David (student)**

tell me step by step how do i Get #23 onto GitHub as a PR (about 45 min). I have zero commits in the repo right now, and the TA checks commits and PRs. this is our next step. go


**Claude (AI response)**

Here it is as a plain checklist, one action per step. Run everything in the VS Code terminal inside the `SOEN341-Randoms` folder, one command at a time.

**Step 1: Remove the lock file**
```
Remove-Item .git\index.lock
```
✔ No output means it worked.

**Step 2: Check what changed**
```
git status
```
✔ You should see `tests/README.md` as modified, plus untracked `.github/workflows/`, `docs/process/TEST_STRATEGY.md` and `AI_Log/David_Ungureanu/`. If you see much more than that, stop and paste it here.

**Step 3: Get the latest `main`**
```
git pull
```
✔ It should say "Already up to date" or list some updated files.

**Step 4: Create your branch**
```
git checkout -b chore/issue-23-ci-checks
```
✔ It should say "Switched to a new branch".

**Step 5: Commit 1, the CI workflow**
```
git add .github/workflows/ci.yml
git commit -m "Add CI workflow for tests and build (#23)"
```

**Step 6: Commit 2, the test docs**
```
git add docs/process/TEST_STRATEGY.md tests/README.md
git commit -m "Add test strategy and document test locations (#23)"
```

**Step 7: Commit 3, your AI log folder**
```
git add AI_Log/David_Ungureanu
git commit -m "Add David's Sprint 1 AI log file"
```

**Step 8: Confirm the 3 commits**
```
git log --oneline -3
```
✔ Your 3 commit messages should be at the top.

**Step 9: Push the branch**
```
git push -u origin chore/issue-23-ci-checks
```
✔ The output should end with `* [new branch] chore/issue-23-ci-checks`. A 403 or "permission denied" error means you need Write access from Ahmad.

**Step 10: Open the PR**
1. Go to github.com/madmalli05/SOEN341-Randoms.
2. Click the yellow **"Compare & pull request"** button.
3. Check that the base is `main` and compare is `chore/issue-23-ci-checks`.
4. Title: `Add CI checks and test strategy (#23)`.
5. Fill in the template. The filled-in body from my previous message is ready to paste. The key line is `Closes #23`, and tick "AI assistance used".
6. On the right: under **Reviewers** add Ahmad or Maliheh, under **Assignees** add yourself.
7. Click **Create pull request**.

**Step 11: Collect the evidence**
1. Wait about 1 minute on the PR page until **"CI / Test and build"** shows ✔, then take a screenshot.
2. On the Project board, move Issue #23 to **In Review**.
3. Post the PR link in the team chat and ask for a review.

**Don't merge it yourself.** A teammate has to approve it first.

Send me the output of each step if you want me to check it as you go.


**David (student)**

```
PS C:\Users\David Ungureanu\Desktop> Remove-Item .git\index.lock
Remove-Item : Cannot find path 'C:\Users\David Ungureanu\Desktop\.git\index.lock' because it does not exist.
At line:1 char:1
+ Remove-Item .git\index.lock
+ ~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : ObjectNotFound: (C:\Users\David ....git\index.lock:String) [Remove-Item], ItemNotFound
   Exception
    + FullyQualifiedErrorId : PathNotFound,Microsoft.PowerShell.Commands.RemoveItemCommand
```


**Claude (AI response)**

The command is fine, you're just one folder too high. Your terminal is on the `Desktop`, not inside the repo. Move into the repo first:

```
cd SOEN341-Randoms
```

Your prompt should now end in `...\Desktop\SOEN341-Randoms>`. Then run Step 1 again:

```
Remove-Item .git\index.lock
```

No output means it worked. Continue with Step 2 (`git status`) and paste the output here.

> Omitted (in the full Chat 1 conversation): exchanges confirming each step: removing the lock file, git status (only the four expected changes), creating the branch, commit 1 (ef906b6) and commit 2 (3ed72f5).


**David (student)**

```
PS C:\Users\David Ungureanu\Desktop\SOEN341-Randoms> git add AI_Log/David_Ungureanu
PS C:\Users\David Ungureanu\Desktop\SOEN341-Randoms> git commit -m "Add David's Sprint 1 AI log file"
[chore/issue-23-ci-checks ae4a2e4] Add David's Sprint 1 AI log file
 1 file changed, 42 insertions(+)
 create mode 100644 AI_Log/David_Ungureanu/Sprint_1_AI_Log.md
PS C:\Users\David Ungureanu\Desktop\SOEN341-Randoms> git log --oneline -3
ae4a2e4 (HEAD -> chore/issue-23-ci-checks) Add David's Sprint 1 AI log file
3ed72f5 Add test strategy and document test locations (#23)
ef906b6 Add CI workflow for tests and build (#23)
PS C:\Users\David Ungureanu\Desktop\SOEN341-Randoms>
```


**Claude (AI response)**

All 3 commits are there. Now send them to GitHub.

**Step 9: Push.**
```
git push -u origin chore/issue-23-ci-checks
```

It should end with:
```
 * [new branch]      chore/issue-23-ci-checks -> chore/issue-23-ci-checks
branch 'chore/issue-23-ci-checks' set up to track 'origin/chore/issue-23-ci-checks'.
```

If a browser sign-in pops up, approve it. If you get **403** or **"Permission denied"**, Ahmad needs to give you Write access first. Paste the output.


**David (student)**

```
PS C:\Users\David Ungureanu\Desktop\SOEN341-Randoms> git push -u origin chore/issue-23-ci-checks
Enumerating objects: 23, done.
Counting objects: 100% (23/23), done.
Delta compression using up to 12 threads
Compressing objects: 100% (13/13), done.
Writing objects: 100% (16/16), 4.40 KiB | 2.20 MiB/s, done.
Total 16 (delta 6), reused 0 (delta 0), pack-reused 0 (from 0)
remote: Resolving deltas: 100% (6/6), completed with 4 local objects.
remote:
remote: Create a pull request for 'chore/issue-23-ci-checks' on GitHub by visiting:
remote:      https://github.com/madmalli05/SOEN341-Randoms/pull/new/chore/issue-23-ci-checks
remote:
To https://github.com/madmalli05/SOEN341-Randoms.git
 * [new branch]      chore/issue-23-ci-checks -> chore/issue-23-ci-checks
branch 'chore/issue-23-ci-checks' set up to track 'origin/chore/issue-23-ci-checks'.
PS C:\Users\David Ungureanu\Desktop\SOEN341-Randoms>
```


**Claude (AI response)**

It's pushed. Your branch and 3 commits are on GitHub.

**Step 10: Open the PR.** Open the link Git gave you (Ctrl+click it in the terminal):
**https://github.com/madmalli05/SOEN341-Randoms/pull/new/chore/issue-23-ci-checks**

1. Check the top: **base: `main`** ← **compare: `chore/issue-23-ci-checks`**.
2. **Title:** `Add CI checks and test strategy (#23)`
3. **Description:** the team's template will already be in the box. Replace it with this, adjusting anything that isn't accurate:

> [A first version of the PR description appeared here. It was replaced by the corrected version in A.5, which is the one used on GitHub.]

4. In the right sidebar:
- **Reviewers:** add Ahmad (`madmalli05`) or Maliheh
- **Assignees:** click "assign yourself"
- **Projects:** add the team's project board, if it shows up
5. Click **Create pull request**.

**Step 11: Collect the evidence.**
- Wait about a minute on the PR page until **"CI / Test and build"** turns ✔, and take a screenshot.
- Move Issue #23 to **In Review** on the board.
- Post in the team chat: *"PR for #23 (CI + test strategy) is up, needs 1 review: [link]"*

Tell me when the check finishes. If it shows ✘, paste what it says.

### A.5 · The PR description used on GitHub (AI-004)


**David (student)**

here is the text:

> [David pasted the team's empty pull request template, the contents of .github/PULL_REQUEST_TEMPLATE.md in the repository.]


**Claude (AI response)**

That's the empty template. Select all of it in the description box (click inside, then Ctrl+A), delete it, and paste this filled-in version instead:

```
## Related Issue

Closes #23

## Summary

Adds a GitHub Actions CI workflow that runs on every pull request and every push to main: installs dependencies (npm ci), runs server and client tests (npm test), and builds both apps (npm run build). Until the app scaffold is merged to main, the job passes with a notice so documentation PRs aren't blocked.

Also adds docs/process/TEST_STRATEGY.md (tools, merge rules, Given/When/Then acceptance criteria, Sprint 1 test plan for US-01 to US-04), updates tests/README.md to point to where tests live, and creates my AI log folder.

## Acceptance criteria

- [x] CI runs automatically on pull requests and pushes to main
- [x] CI runs install, tests and build for both workspaces
- [x] Test strategy documented and linked from tests/README.md

## Validation performed

- [x] Automated tests
- [ ] Manual testing
- [x] Static analysis or linting
- [ ] Peer review
- [x] Documentation reviewed

Commands and results:

    CI commands checked against feature/sprint-1-ahmad-profile-resume:
    npm ci         -> succeeded
    npm test       -> 6/6 tests passed (5 server, 1 client)
    npm run build  -> succeeded
    Workflow YAML validated.
    CI result for this PR: see checks below.

## AI disclosure

- [ ] No AI assistance used
- [x] AI assistance used; log entry to be added before sprint submission

AI log path or link: AI_Log/David_Ungureanu/Sprint_1_AI_Log.md

## Review checklist

- [x] I understand the submitted code and documentation.
- [x] No secrets or personal data were committed.
- [x] Relevant documentation and change logs were updated.
- [ ] Screenshots are attached for UI changes, when applicable.
```

I changed the AI disclosure line to **"log entry to be added before sprint submission"**, since your log is still the empty template. It's accurate as written. Once you fill in the log, you can edit the PR description back to "recorded".

Before you click, set the **Title** to `Add CI checks and test strategy (#23)`. Then add a **Reviewer** and yourself as **Assignee**, and click the green **Create pull request** button at the bottom.

> Formatting note: in the original response, the "Commands and results" lines were inside a nested "text" code block; they are shown indented here so the block renders correctly.

### A.6 · Not merging my own PR (AI-004)


**David (student)**

do i click merge pull request?


**Claude (AI response)**

**No, don't click it.** The fact that GitHub lets you means `main` isn't protected yet, not that you're allowed to merge.

The team's rules say:
- **CONTRIBUTING.md:** *"Request at least one teammate review. Resolve review comments before merge."*
- **TEAM_PROCESS.md:** *"At least one teammate reviews each pull request. The author does not count as the reviewer."*

If you merge your own PR without a review, you break the process your team documented, and the TA checks exactly this: PRs **with reviews**.

**What to do instead:**
1. **Check the CI result.** Near the merge button, you should see **"All checks have passed"** with **CI / Test and build ✔**. Take a screenshot of that.
2. **Ping your reviewer** in the team chat:
> "My PR for #23 (CI workflow + test strategy) is up: [PR link]. Can someone review it? It's the process we'll all use, so worth a look before the lab."
3. **Wait for an approval.** When Ahmad or Maliheh approves (you'll see a green ✔ "Approved" in the PR timeline), *then* you, or the reviewer, click **Merge pull request**. Use **"Squash and merge"**, since the team's rules prefer squash merging.
4. **After merging**, click **Delete branch**.

For the lab, an **open PR that's waiting for review and has passing CI** is good evidence on its own, so it doesn't need to be merged before tonight.

What does the checks section show: ✔, ● (still running) or ✘?

### A.7 · Checking the AI log against the rules (AI-005)


**David (student)**

heres the project doc again. comparing it to the first ai log. does it make sense? do all the ai interactions comply with AI usage rules in the project description?

> [Response summary; full text in the Chat 1 conversation. Claude found that the uses were allowed and disclosed but the log was not yet compliant: (1) essential interactions were missing (the drafting of the CI workflow and test strategy in Chat 1, and response A1 in Chat 2); (2) the document was evidence only, without the required entry fields; (3) some statements did not match what happened (the setup prompt claimed the PR was already open; the two chats gave different git instructions; an early PR text claimed the log was already recorded); (4) the test validation had been run by the AI, not by David. It proposed the AI-001 to AI-004 structure used in this document.]


**David (student)**

can you give me back a final pdf with not all of the interactions but all the essential ones

> [Claude compiled this document.]

### A.8 · Finishing my QA deliverables (AI-006, September 27)

> Prompts are verbatim. Claude's longer responses are summarized in brackets; their full text is in the Chat 1 conversation.


**David (student) · 20:34**

consider steps 2,3 and 5 are complete and i have the pdf file of the ai logs done. please instruct me on finishing my tasks for the deliverable as well as how do i complete them

> [Claude sent templates for FINAL_DEMO_VERIFICATION.md and the contribution record, a Markdown version of this log, and a seven-step plan (record the snapshot, write the report, rerun tests, place the AI log, write the contribution record, open the PR, final checks).]


**David (student) · 20:42**

alright lets go one step at a time, step 1 is done, step 2 please give more detail about completion for step 4 go into more detail about submitting the logs and finally please go into step by step of all the steps needed to finish the project so that i may submit it as soon as possible ie less than 30 min

> [Claude detailed how to fill each section of the report, how to place the Markdown and PDF logs in AI_Log/David_Ungureanu/, and the commit and PR commands.]


**David (student) · 20:44**

i know about the ai log, but can i check if my teammates already did the demo verification?

> [Claude gave git commands to search all branches. The output showed only Amal's AMAL_MANUAL_ACCEPTANCE.md, merged in PR #33, and no FINAL_DEMO_VERIFICATION.md. Claude explained how to reference her report and, after David shared it, drafted sections 9 and 10 of the report from its contents.]


**David (student) · 20:53**

can you fill in this document for me i have no idea what the answers are

> [Claude declined to invent results and checked the clone read-only instead: no new tests, TEST_STRATEGY.md unchanged, no registration/login on main, no app-code changes since 0f5f813. It proposed that David do ten browser checks while Claude wrote the tests and the strategy correction.]


**David (student) · 20:55**

go

> [Claude wrote server/test/resume-upload-limits.test.ts (8 tests), ran the suite on a separate copy (13/13 server, 1/1 client passed), and corrected TEST_STRATEGY.md.]


**David (student) · 21:04**

test results: 1. yes 2. yes 3. yes 4. yes 5. yes 6. yes 7. yes 8. yes 9. yes 10. back to default


**David (student) · 21:17**

fill it in for me OS: 25H2 browser: check pasted all passed CI ran

> [Claude filled FINAL_DEMO_VERIFICATION.md with these observations and environment details and drafted the contribution record.]


**David (student) · 21:20**

before anything else, please use this document as the AI logs. lets keep going

> [David attached his log (entries AI-001 to AI-005). Claude asked whether to add tonight's work; David chose to keep his document and add tonight's session only. Claude added this entry and section.]



---

## Appendix B · Chat 2 (essential excerpts)

> Verbatim excerpts from the planning chat (A0 and A2). Chat 2 was first exported as plain text, so its formatting (headings, lists, code blocks) was restored; the wording is unchanged. Omitted parts are marked; A1 and the rest of the conversation are in Chat 2.

### B.1 · Setup message and A0 (AI-003)


**David (student)**

I'm taking SOEN 341 this fall and our 6-person team is building CareerConnect, a job search and application tracking web app. The Sprint 1 spec is attached.

My role: Repository/Review Coordinator & QA Lead (testing, CI, review evidence, acceptance-criteria checks, deployment, demo prep).
Team: Maliheh Sharafi (requirements/user stories), Ahmad Malli (profile + resume upload, repo owner), Haroune (registration/login), Tudor (sprint coordinator: board, planning, risks, minutes), plus one new member.
Stack: React + TypeScript + Vite, Node + Express, PostgreSQL + Prisma (later), Jest, React Testing Library, Supertest, GitHub Actions, Vercel + Render, Gemini API.
Repo: private, npm workspaces (client/, server/), docs/ folder, PR template, Definition of Done, branch naming like chore/issue-N-name, 25 Issues (US-01 to US-15, TASK-01 to TASK-10).
Current state: my PR for Issue #23 (CI workflow + test strategy) is open. Ahmad's profile/resume branch has 6 passing tests. Haroune's login branch isn't pushed yet.
Deadlines: TA lab check-in today, final submission Monday 12AM.
Rules: every AI interaction must be logged in my AI log (prompt, output, my modifications, validation), so keep answers traceable, and tell me what I need to verify myself.

If you need information to answer well, ask me one specific question first. Confirm you understand, then wait for my first question.

> [Note: "my PR for Issue #23 ... is open" was inaccurate at the time; no PR had been pushed yet. See AI-003.]


**Claude (A0) (AI response)**

Understood. Here's how I read the situation, so you can check it:

**Sprint 1:** 15 points, worth 3% of the course. The heaviest items are user stories (3.0), sprint planning (3.0), the AI usage log (2.0) and task breakdown (1.5). The two-feature demo is only 1.0. On Monday you submit one document: a cover page, a copy of the README, and a working repo link. Everything else (minutes, AI logs, the board, PRs) gets judged from the repo and at the lab check-ins. Check on Moodle what "Monday 12AM" means. It usually means the midnight between Sunday and Monday, not Monday night.

**Your part:** CI, test strategy, review evidence, acceptance-criteria checks, deployment and demo prep. In practice that means getting PRs merged with CI passing, and showing that the two demo features (Haroune's login and Ahmad's profile/resume upload) meet their acceptance criteria.

**Keeping it traceable:** I'll number my answers (A1, A2, …). Each one ends with a short "For your AI log" block: what I suggested, what it's based on (the spec, a file in your repo, or general knowledge), and what you need to check yourself. You write the Decision and Reflection fields; I won't fill those in. This setup message counts as a log entry too (A0).

I also looked at the folder you linked (`SOEN341-Randoms`). If it's an up-to-date copy of the repo, three things matter for today's check-in:

- **AI logs:** `AI_Log/` only has folders for you and Ahmad. The spec requires one for each of the 6 members, each holding a PDF report per sprint. Right now both logs are `.md` files.
- **Minutes:** `docs/meetings/` has only a template and a README, with no actual meeting minutes. Minutes are worth 1.0.
- **Git lock file:** there's a leftover `.git/index.lock`. If no git command is running, git will refuse to commit or switch branches until that file is deleted.

**My one question:** is `SOEN341-Randoms` an up-to-date clone of the team repo? It's checked out on `main` and has `src/` and `tests/`, but no `client/`, `server/` or root `package.json`. So either it's an old copy or the code lives on branches that aren't merged yet. Your answer tells me whether I can rely on those files when I answer you.

Ready for your first question.

> Omitted (in the full Chat 2 conversation): the messages between A0 and A2, including Claude's response A1.

### B.2 · A2: today's priorities (AI-003)


**Claude (A2) (AI response)**

### A2: Today's priorities, then Task 1 step by step

I checked your clone again first. Nothing has changed since A1: the lock file is still there, and only your four files are pending (three new, plus `tests/README.md`).

**A correction to A1.** I told you to merge Maliheh's branch, then Ahmad's, then yours. Merge yours first instead, or right after Maliheh's. Your PR only adds new files plus `tests/README.md`, which no other branch touches, so it won't conflict. Once your workflow is on `main`, Ahmad's PR gets a real CI run on GitHub before it merges, and that run is your best review evidence.

**Priorities for today (check-in at about 6:30 PM)**

1. **Get #23 onto GitHub as a PR (about 45 min).** You have zero commits in the repo right now, and the TA checks commits and PRs.
2. **Reviews and merging (about 1 h).** Ask one teammate to review your PR. Review Maliheh's docs PR and Ahmad's PR yourself against their acceptance criteria. After yours merges, Ahmad clicks **Update branch** on his PR so CI runs his 6 tests on GitHub. Take a screenshot of that run.
3. **Demo dry run for #24 (about 30 min).** On the laptop you'll present from, check out Ahmad's branch, run `npm ci` then `npm run dev`, and go through: edit the profile, upload and delete a fake PDF, and try a `.txt` file to show it gets rejected. Show login only if Haroune has pushed by then.
4. **TA access for #25 (5 min, at the check-in).** Ask the TA for their GitHub username and whether the instructor also needs access. Ahmad adds them. This is your only chance to ask in person before Monday.
5. **Message Tudor about the gaps (10 min):** no meeting minutes yet, `WORK_PLAN.md` and `SPRINT_PLAN.md` still TBD, `AI_Log` folders missing for three members, and no team table in the README. Suggest someone takes minutes at today's check-in. That would be your first real minutes file.

**Before Monday, not today:** finish your AI log and export it to PDF; review Haroune's PR using the checklist in `TEST_STRATEGY.md`; do a small cleanup PR (remove the skip check, delete `src/`, add `.gitattributes`); and put together the submission document once the README is final. Skip deployment for Sprint 1. The spec doesn't require it, and your own `FEATURES_AND_SCOPE.md` lists it as out of scope.

> Omitted (in the full Chat 2 conversation): Task 1, Steps 0 to 2 (close editors, delete the lock file, check the git identity).

**Step 3. Create the branch.** Your uncommitted files move to it with you.
```
git pull
git switch -c chore/issue-23-ci-test-strategy
```

**Step 4. Make two edits before committing**
- In `.github/workflows/ci.yml`, line 37: change `node-version: 20` to `node-version: 22`. Log this as your own change to the AI draft.
- `AI_Log/David_Ungureanu/Sprint_1_AI_Log.md` is still the blank template ("Sprint N", "Team member: TBD"). At minimum, fill in the header and add two short entries: AI-001, the earlier chat that drafted `ci.yml`, `TEST_STRATEGY.md` and `tests/README.md`; and AI-002, this chat (A0–A2). Your PR will say AI use is recorded, so a blank log contradicts it. The full details can wait until Monday.

> Omitted (in the full Chat 2 conversation): Steps 5 to 9 (commit, push, open the PR with a draft description, check CI, run the tests yourself). These were not followed; the equivalent steps from Chat 1 were used (Appendix A.4).

**For your AI log (A2)**
- **Task:** plan today's Sprint 1 work; step-by-step for getting #23 onto GitHub
- **Purpose:** planning and process
- **Based on:** the Sprint 1 spec, `CONTRIBUTING.md`, `FEATURES_AND_SCOPE.md`, the PR template, and a read-only check of your clone
- **AI-suggested content:** the priority order, the merge-order correction to A1, the git commands, and the PR description draft
- **Verify yourself:**
  - #23's actual acceptance criteria on GitHub, and whether the skip-when-no-package.json behaviour satisfies them
  - that you have Write access to the repo
  - your own test run in step 9: the PR should report your run, not mine
  - that the chat link opens for the TA before you rely on it; if it doesn't, paste the full prompts and responses into your log's appendix
- **Decision and Reflection:** yours to write

If it would help, I can draft the AI-002 entry for your log now, covering this chat. You'd still write its Validation, Decision and Reflection yourself.


---

## Appendix C · Generated CI workflow

> .github/workflows/ci.yml as generated in Chat 1 (AI-002) and committed unchanged in ef906b6.

```
# Continuous integration for CareerConnect (Issue #23, TASK-08)
# Runs on every pull request and on every push to main.
# Installs dependencies, runs all client + server tests, and builds both apps.
# Until the application scaffold (root package.json) is merged, the job passes
# with a notice so documentation-only PRs are not blocked.

name: CI

on:
  pull_request:
  push:
    branches: [main]

jobs:
  test-and-build:
    name: Test and build
    runs-on: ubuntu-latest

    steps:
      - name: Check out code
        uses: actions/checkout@v4

      - name: Detect application workspace
        id: app
        run: |
          if [ -f package.json ]; then
            echo "present=true" >> "$GITHUB_OUTPUT"
          else
            echo "present=false" >> "$GITHUB_OUTPUT"
            echo "::notice::No root package.json yet; skipping install, test and build."
          fi

      - name: Set up Node.js
        if: steps.app.outputs.present == 'true'
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm

      - name: Install dependencies
        if: steps.app.outputs.present == 'true'
        run: npm ci

      - name: Run tests (server + client)
        if: steps.app.outputs.present == 'true'
        run: npm test
        env:
          CI: true

      - name: Build (server + client)
        if: steps.app.outputs.present == 'true'
        run: npm run build
```

> docs/process/TEST_STRATEGY.md and tests/README.md (also generated in AI-002) are in the repository at commit 3ed72f5.
