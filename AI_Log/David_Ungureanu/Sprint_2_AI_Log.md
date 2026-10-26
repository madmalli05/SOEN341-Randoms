# Sprint 2 AI Usage Log

**Team member:** David Ungureanu
**Role:** Technical QA and demo verification
**Sprint:** 2
**Project:** CareerConnect (github.com/madmalli05/SOEN341-Randoms)
**AI tool:** Claude (Anthropic), claude.ai (continuing the conversation used in Sprint 1, "Chat 1")
**Period covered:** October 25, 2026, 14:01–22:52
**Chat link:** https://claude.ai/code/session_015XeSguz3j5rTa9xAhHUCcQ (private to my account; I can open it during the assessment)

Appendix A keeps my prompts; long pasted command output is shortened where marked. Claude's responses are summarized, with verbatim excerpts of the key parts of AI-S2-006 and AI-S2-007; the full responses are in the conversation above. Claude edited files in my local clone when asked; I ran every command, made every commit and pushed every change myself. I can explain every accepted output.
The PDF version of this log is `Sprint_2_AI_Log.pdf` in this folder.

## Entries

| Entry | Task | Date, time | Related |
|---|---|---|---|
| AI-S2-001 | Understand the Sprint 2 guidelines and start this log | Oct 25, 14:01 | Sprint 2 guidelines (SOEN341_CareerConnect_Sprint2.pdf) |
| AI-S2-002 | Plan the order of my Sprint 2 QA work (issue #44) | Oct 25, 14:08 | Issues #31, #38, #44, #46–#75; PRs #76, #77, #79, #81 |
| AI-S2-003 | Check merge status, verify the clean PostgreSQL setup, fix the local test-environment defect | Oct 25, 14:14–20:45 | #44, #31; server/test/env.ts; main `a83e607` |
| AI-S2-004 | Correct the #31 setup docs; read the 18 active acceptance specifications and the PR list | Oct 25, 20:45–21:20 | #31; README.md, server/README.md, docs/lab-2/RUN_AND_DEMO.md; #46–57, #60–63, #68–69 |
| AI-S2-005 | Merge main and resolve conflicts; write the integrated acceptance test suite | Oct 25, 21:21–21:40 | #44; server/test/acceptance-sprint2.test.ts; main `3003bfd` |
| AI-S2-006 | Verify CI, run the manual browser pass, diagnose View PDF, write the acceptance results | Oct 25, 21:40–22:10 | #44, #52, #60, #62, #68, PR #85; commit `0d4f71b`; docs/sprint-2/ACCEPTANCE_RESULTS.md |
| AI-S2-007 | Retest after PR #85 merged; finalize the acceptance results, this log and my contribution record | Oct 25, 22:19–22:52 | #44, #60, #62, #68; PRs #85, #76, #86; commit `a8683d7` (= main `da0257c`); docs/contributions/David_Ungureanu_Sprint2.md |

## AI-S2-001 · Understand the Sprint 2 guidelines and start this log

**Date:** 2026-10-25, 14:01
**Purpose of AI Use:** Requirements analysis and planning
**AI Tool:** Claude (Anthropic), claude.ai
**Related Issue/PR/File:** Sprint 2 guidelines (SOEN341_CareerConnect_Sprint2.pdf, 3 pages)
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.1

**AI-suggested content:** A summary of the Sprint 2 guidelines: the four features (three required, the recruiter dashboard started), the delivery instructions (user stories and tasks in GitHub, at least two acceptance tests per Sprint 1 and Sprint 2 user story stored as labelled and linked issues, CI demonstrated, board and plan maintained, meeting minutes, a contribution log with time spent, a demo), the AI-log rules carried over from Sprint 1, the one-page summary report, and the grading scheme. It flagged the differences from Sprint 1 and the parts likely to fall under my QA role (acceptance tests, CI demonstration, demo verification).

**Validation:** Compared with the team's Sprint 2 task separation received at 14:08: it assigns me issue #44 (CI, integrated acceptance tests and demo verification), which matches the QA items identified in the summary.

**Decision:** Accepted as the basis for planning (see AI-S2-002).

## AI-S2-002 · Plan the order of my Sprint 2 QA work (issue #44)

**Date:** 2026-10-25, 14:08
**Purpose of AI Use:** Project planning and task sequencing
**AI Tool:** Claude (Anthropic), claude.ai
**Related Issue/PR/File:** Issue #44 (my task), tracker #38, #31, acceptance specifications #46–#75, PRs #76, #77, #79, #81
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.2

**AI-suggested content:** An ordered plan for #44 based on the team's task message and my assigned prompt: inspect the current repository state; verify a clean PostgreSQL/Prisma setup and fix the #31 documentation mismatch; verify CI against the isolated test database; do the assigned reviews early so integration can merge; write integrated regression tests; execute the active acceptance specifications (keeping #58–59, #64–67 and #70–75 deferred/NOT RUN) and log defects; rehearse the demo on the final merged commit; and publish a QA PR linked to #44 with Tudor as reviewer. It also listed the prerequisites to confirm before starting (local PostgreSQL/Docker, which PRs are merged) and suggested tracking my real time from now on.

**Validation:** Checked against the repository in AI-S2-003: PRs #77, #79, #80, #81, #82 and #83 were merged into main (`a83e607`); #43 (recruiter) and #76 (plan) were not.

**Decision:** Modified: the review of #79 was dropped because it was already merged; the recruiter part of the end-to-end flow is blocked until #43 merges.

## AI-S2-003 · Check merge status, verify the clean setup, fix the local test environment

**Date:** 2026-10-25, 14:14–20:45 (with breaks)
**Purpose of AI Use:** Research (repository state), setup verification, debugging, code change (test infrastructure)
**AI Tool:** Claude (Anthropic), claude.ai, with read/write access to my local clone
**Related Issue/PR/File:** #44, #31; `server/test/env.ts`; tested commit `a83e607` (main) on branch `test/issue-44-qa-ci-acceptance`
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.3

**AI-suggested content:** Commands to check which PRs were merged; a reading of the setup and CI files (docker-compose, .env.example, CI workflow, test guards) and of the Node requirements in the locked dependencies (Prisma 7: ^20.19, ^22.12 or >=24; Vite 7: ^20.19.0 or >=22.12.0), showing that README.md, server/README.md and docs/lab-2/RUN_AND_DEMO.md are out of date (#31); a step-by-step clean setup; a diagnosis that Jest did not load the local `.env`, so every server suite stopped at the test-database guard; and a fix in `server/test/env.ts`. The first version wrote the values to the shared environment and only fixed the later test files; the second copies them into each test file's own environment without overriding existing values. Advice not to run `npm audit fix` the night before the deadline.

**Validation:** My own runs on Windows 11, Node v24.14.1, npm 11.11.0, Docker (postgres:17-alpine): both databases healthy; `npm ci` (652 packages); `npm run db:generate`, `db:migrate` (initial_foundation applied) and `db:seed` succeeded; `npm run build` succeeded. `npm test` before the fix: 6/6 server suites failed, 0 tests run. After the first fix: 5/6 suites passed (39 tests). After the second fix: server 6/6 suites, 47/47 tests passed; client 5/5 suites, 21/21 tests passed. `npm audit --omit=dev`: 3 high-severity production advisories (body-parser, multer, zod).

**Decision:** Accepted the second version of the fix; the `_test` database guard is unchanged. The dependency advisories are to be recorded and raised as an issue rather than fixed tonight.

## AI-S2-004 · Correct the #31 setup docs; read the acceptance specifications

**Date:** 2026-10-25, 20:45–21:20
**Purpose of AI Use:** Documentation writing; research (reading the acceptance specifications and PR status)
**AI Tool:** Claude (Anthropic), claude.ai, with my local clone and the Claude app's browser panel (signed in to GitHub by me; read-only use)
**Related Issue/PR/File:** #31, #44; README.md, server/README.md, docs/lab-2/RUN_AND_DEMO.md; acceptance specifications #46–57, #60–63, #68–69
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.4

**AI-suggested content:** Corrected the Node prerequisite in README.md and server/README.md to 20.19+ (20.x), 22.12+ (22.x) or 24+, added the Windows `Copy-Item` command and a note on how tests use the isolated test database, replaced the README's outdated "data resets on restart" note, and marked the Lab 2 guide as historical. Read issue #44, the 18 active acceptance specifications (Given/When/Then) and the PR list, which showed that #78 (recruiter) and #84 had been merged after my last pull, #85 and #76 were open, and my #44 draft PR had not been created yet.

**Validation:** I committed the test fix and the documentation separately and pushed the branch. The specification text was read directly from the GitHub issues.

**Decision:** Accepted the documentation changes; the specifications are the basis for the acceptance run.

## AI-S2-005 · Merge main, resolve conflicts, write the acceptance test suite

**Date:** 2026-10-25, 21:21–21:40
**Purpose of AI Use:** Code generation (acceptance tests), merge-conflict resolution, documentation
**AI Tool:** Claude (Anthropic), claude.ai, with read/write access to my local clone
**Related Issue/PR/File:** #44, #31; `server/test/acceptance-sprint2.test.ts`; README.md, docs/lab-2/RUN_AND_DEMO.md; merged main `3003bfd` (includes #78 and #84)
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.5

**AI-suggested content:** Resolved the merge conflicts by keeping main's Sprint 2 rewrite of the Lab 2 guide and README wording plus the exact Node requirement (#31), and corrected the guide's "22.12+ or a compatible newer release" wording because Node 23 is not supported by Prisma 7. Wrote a PR description and label/milestone advice. Read the server routes and repositories and wrote `acceptance-sprint2.test.ts`: one test per active acceptance specification (#46–57, #60–63, #68–69), run against the isolated PostgreSQL test database, with restarts simulated by a fresh app instance over the same database and file storage. The first run failed #68 because the test expected `candidateName`; the recruiter view returns `candidate.fullName`, so the test (not the app) was corrected.

**Validation:** My own runs on Windows on the merged code: before the new suite, server 8/8 suites, 54/54 tests; client 6/6 suites, 35/35 tests. With the suite: first run 71/72 (the #68 field-name assumption); after the correction, server 9/9 suites, 72/72 tests; client 6/6 suites, 35/35 tests.

**Decision:** Accepted. The #68 failure was a test assumption, not an application defect; the recruiter field name was confirmed in `applicationTracking.ts`.

## AI-S2-006 · Verify CI, run the manual browser pass, diagnose View PDF, write the acceptance results

**Date:** 2026-10-25, 21:40–22:10
**Purpose of AI Use:** Testing (manual test plan), debugging, test code, documentation (acceptance report)
**AI Tool:** Claude (Anthropic), claude.ai, with read/write access to my local clone
**Related Issue/PR/File:** #44, #52, #57, #60, #62, #68, PR #85; tested commit `0d4f71b`; `server/test/acceptance-sprint2.test.ts`; `docs/sprint-2/ACCEPTANCE_RESULTS.md`
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.6

**AI-suggested content:** A list of ten browser checks (M1–M10) for the parts of the specifications the API tests cannot show. A diagnosis of "View PDF downloads instead of opening": the client builds the `?view=1` link correctly and the server switches the header to `inline` for PDFs, so the likely cause was the browser. Added an assertion to the #52 test that View PDF is served `inline` and Download stays `attachment`, then a check of Chrome's PDF setting. Ran `npm audit` on the lockfile and separated production from development advisories. Wrote `docs/sprint-2/ACCEPTANCE_RESULTS.md` with the tested SHA, environment, a result for each of the 18 specifications, the browser checks, commands, defects and findings, blockers and the 12 NOT RUN specifications.

**Validation:** The CI run on `0d4f71b` passed on GitHub. I ran the browser checks myself in Chrome: M1, M3, M4, M8, M9 and M10 passed; Download, Replace and Remove worked; M5–M7 were blocked because the Apply UI (PR #85) is not merged. The updated acceptance file passed 18/18. Chrome was set to "Download PDFs"; after I switched it to "Open PDFs in Chrome", View PDF opened the file, so M2 passed and this was recorded as an environment issue, not a defect.

**Decision:** Accepted the results document. #60, #62 and #68 stay BLOCKED for their browser steps until PR #85 merges and are rerun then; no acceptance issue is closed yet.

## AI-S2-007 · Retest after PR #85 merged; finalize the acceptance results, this log and my contribution record

**Date:** 2026-10-25, 22:19–22:52
**Purpose of AI Use:** Testing (retest plan), research (what changed on main), documentation (acceptance results, AI log, contribution record), checking my records against the course's AI-log rules
**AI Tool:** Claude (Anthropic), claude.ai, with read/write access to my local clone
**Related Issue/PR/File:** #44, #60, #61, #62, #68; PRs #85, #76, #86; commits `6fb704b`, `a8683d7` (application code identical to main `da0257c`); `docs/sprint-2/ACCEPTANCE_RESULTS.md`; this log; `docs/contributions/David_Ungureanu_Sprint2.md`
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.7

**AI-suggested content:** Commands to commit and push the results (`6fb704b`). After Tudor told me Ahmad's part had been merged, Claude compared main with my tested commit. It found that PR #85 only changed the client's Jobs-to-application navigation (plus PR #76's planning documents), with no server, migration or dependency change, so only a merge and `npm test` were needed before retesting. It explained how to finish the merge in the commit-message editor. It gave step-by-step browser checks for M5–M7: create a posting as the recruiter, apply as the job seeker, view the applicants, change the status, check the history from both sides, restart. It suggested a time estimate (about 40 minutes) for my reply to Tudor. It then updated the acceptance results with the final SHA and the M5–M7 results, added this entry, wrote my Sprint 2 contribution record, checked this log against `AI_Log/README.md` (required fields, specific validation evidence, complete prompts or a chat link) and exported it to PDF.

**Validation:** `npm test` on `a8683d7`: server 9/9 suites, 72/72 tests; client 7/7 suites, 39/39 tests. I ran M5–M7 in Chrome myself. M5: the application was submitted and the confirmation message was shown. M6: the recruiter saw the candidate in the applicants list. M7: Under Review and Interview updated correctly from both the recruiter's and the candidate's side.

**Decision:** Accepted, recording the results exactly as run. M7 is marked partial because Offered, Rejected and the restart step were checked only by the automated test. The hours in my contribution record and the reflection below are my own.

## Reflection (written by David, covers AI-S2-001 to AI-S2-007)

For this sprint i used my ai Chatbot(Claude) to organize already existing tasks that were separated as a team. Part of my job was similar to the one i had for sprint 1, where i test code, ensure it meets requirements, and with the help of AI I was able to streamline this process as much as possible. in my opinion, Claude was really helpful for this sprint and can't really say it fell short on my end.

---

## Appendix A · Prompts and responses

### A.1 · Sprint 2 guidelines (AI-S2-001)

**David (student) · Oct 25, 14:01**

> hey claude, me and my team are working on sprint 2 of the deliverable. we've worked together to create this plan of action for the sprint. i need you to familiarize yourself with both the tasks at hand for sprint 2 and my part that will be layed out in the team task separation. Like the last sprint, i would like you to start a sprint 2 ai log starting from this first sprint 2 interaction. sprint 2 documentation attached and task separation is comming on the next response i need to copy and paste them

*(Attachment: SOEN341_CareerConnect_Sprint2.pdf)*

**Claude (AI response) · Oct 25, 14:01**

> [Summary: Claude read the 3-page guidelines and summarized the required features, deliverables, AI-log rules, summary report and grading; listed what changed since Sprint 1 and which items likely belong to the QA role; and started this log. It then asked for the team's task separation.]

### A.2 · Planning the Sprint 2 QA work (AI-S2-002)

**David (student) · Oct 25, 14:08**

> 1. Hey everyone, Sprint 2 is due October 26. Please follow the instructions under your name and reply with your PR link and any blockers. [...]
> 5. David @supitsdavid
>    * Make sure you have sent your assigned prompt to your existing project ChatGPT conversation.
>    * Review Ahmad's PR: https://github.com/madmalli05/SOEN341-Randoms/pull/77. Run the relevant checks and submit your review on GitHub.
>    * Complete #44: CI, integrated acceptance tests and demo verification. Record the tested commit and actual results.
>    * Open your own PR linked to #44 and request Tudor's review.
> [...]
> Complete my Sprint 2 QA responsibilities as David in https://github.com/madmalli05/SOEN341-Randoms, issue #44. [assigned prompt: verify clean setup and fix #31; verify CI against the isolated PostgreSQL test database; add integration/regression coverage for the full registration-to-status-history flow; cover isolation, duplicates, closed jobs, retained resume versions and restart persistence; execute acceptance cases against an identified integrated commit; keep #58–59, #64–67 and #70–75 deferred/NOT RUN; review PRs #79 and #76; rehearse the demo on the final merged commit; open a QA PR linked to #44 with Tudor's review; update the AI log, contribution evidence and only supplied human hours.]
>
> This is all the pertinent information that i've read that might also help you, first step is to choose the order of the steps so lets lay out a plan of action and we can get to work

*(Attachments: the team's per-member Sprint 2 prompts for #40–#45 and Haroune's detailed #40 prompt.)*

**Claude (AI response) · Oct 25, 14:08**

> [Summary: an eight-phase ordered plan for #44 with time estimates, the dependencies on teammates' merges, the prerequisites to confirm (local PostgreSQL or Docker, current PR status), and a note to track real time from now on.]

### A.3 · Merge status, setup verification and the test-environment fix (AI-S2-003)

**David (student) · Oct 25, 14:14–20:43** (prompts, abridged where marked)

> as for #40 to 43 and #79, is there i way i can check directly before asking to see if its there or not?
>
> [pasted output of `git fetch --all --prune` and `git log origin/main`: merges of #77, #79, #80, #81, #82, #83; branches for #43 and the Sprint 2 plan not merged]
>
> [pasted output of `git pull` (fast-forward to a83e607) and `git switch -c test/issue-44-qa-ci-acceptance`]
>
> i havnt run these commands yet put them on hol for now. my only docker container is the one i had for another class. do i use the same?
>
> [pasted `docker ps`, `docker compose up -d postgres postgres-test`, `npm ci`, `db:generate`, `db:migrate`, `db:seed`, `npm run build` and three `npm test` runs, plus `npm audit --omit=dev`]

**Claude (AI responses)**

> [Summary: how to check merge status on GitHub and from the terminal; a table of merged and unmerged work; phase 0 commands; a reading of the setup/CI files and Node requirements; that the other class's Docker container should stay separate and only ports 5432/5433 matter; the phase 1 setup commands; the diagnosis of the Jest `.env` defect and two versions of the fix in `server/test/env.ts`.]

### A.4 · #31 docs and acceptance specifications (AI-S2-004)

**David (student) · Oct 25, 21:11–21:15**

> code was sent in, whats the next step
>
> just signed in, whats next and throw up a progress bar for my part of sprint 2 somewhere that i can see.

**Claude (AI responses)**

> [Summary: commit/push commands for the test fix and the #31 documentation; a request to sign in to GitHub in the app's browser panel; a task list showing progress through the eight phases; the 18 specifications read from GitHub; and the finding that #78 and #84 had merged and the draft PR did not exist yet.]

### A.5 · Merge, PR description and acceptance tests (AI-S2-005)

**David (student) · Oct 25, 21:21–21:38**

> [pasted output: `git fetch origin`, `git merge origin/main` with conflicts in README.md and docs/lab-2/RUN_AND_DEMO.md]
>
> this is the active description: [the team PR template] the template as always whats the label i should put?
>
> [pasted output of `npm ci`, `npm run db:generate` and three `npm test` runs]

**Claude (AI responses)**

> [Summary: conflict resolution in both files; labels `sprint-2` + `task` (optionally `documentation`) and the Sprint 2 milestone; a work-in-progress PR description; the acceptance test suite; the diagnosis that the #68 failure was the test's field-name assumption, and the corrected test.]


### A.6 · CI check, browser pass and View PDF (AI-S2-006)

**David (student) · Oct 25, 21:40–22:07**

> [pasted output of the commit and push of `0d4f71b`]
>
> M1 - YES M2 - when opening a document, all buttons (View PDF, Download, Replace) result in the file download except for Remove that actualy works. [...] M3 - jobs page works as intended all tests pass M4 - the message "No jobs match your filters. Try another search or clear the filters." was displayed M5 - when clicking to aply on a listing i get "The application flow is not available yet. No application has been submitted." M6 - can't tell because i can't apply as the candidate
>
> i just tested replace and it worked, unfortunately i still can seem to get view pdf to work M8 - yes gone from the list M9 - yielded the print of "Failed to fetch" so test succesful M10 - everything saved and viewable the seccond time around as well
>
> [pasted output of `npm test -w server -- acceptance-sprint2`: 18/18 passed]
>
> it was set to the wrong option. its works

**Claude (AI responses, relevant excerpts)**

> On View PDF, I checked the server code and it looks right. With `?view=1` on a PDF, it switches the header from `attachment` (download) to `inline` (open in the browser). So either something in the running app changes that header, or Chrome is set to download PDFs. To tell which, I added a check to the #52 acceptance test. It confirms that `?view=1` returns `inline` and plain Download still returns `attachment`.
>
> The #52 check passes. With `?view=1` the server sends `inline`, and plain Download sends `attachment`, which is correct. So the server is fine, and the problem is most likely a Chrome setting. [...] If "Download PDFs" is selected: switch it to "Open PDFs in Chrome", go back to the profile page and click View PDF again. If it opens, M2 passes. I'll record the download as a browser setting, not a defect.
>
> [Summary of the rest: the M1–M10 checklist; the npm audit breakdown (8 advisories; production: body-parser, multer, zod); the acceptance results document.]

### A.7 · Retest after PR #85 and final records (AI-S2-007)

**David (student) · Oct 25, 22:19–22:52**

> [pasted `npm test` output: server 72/72, client 35/35]
>
> [pasted output of `git add`, `git commit` and `git push`: `6fb704b`]
>
> i just talked with tudor who informed me he merged ahmads part so we can rerty testing the components that didnt work earlier
>
> [pasted output of `git fetch origin; git log --oneline -8 origin/main`: PRs #85 and #76 merged, main at `da0257c`]
>
> Tudor is on standby waiting to approve the pull request, he asked me if id be done in 30 min. what do i say?
>
> [the merge commit-message editor] im stcuk here now after step1:
>
> [pasted `npm test` output: server 72/72, client 39/39]
>
> M5 - yes confirmation message shown
> M6 - candidate is listed
> M7 - under review and interview were both tested from both sides and it updates as it should
> Please use this info to update both result doc and Ai Log and contribution log as this is the last interaction that should be included for sprint 2. Make sure to follow sprint 2's ai log specifications and double-check all our material is acceptable by those standards. let me know when to push and to tell tudor to merge the PR

**Claude (AI responses, relevant excerpts)**

> Both PRs are on main now: PR #85 wires the Apply button to the application form. It only changes the client, so nothing about the setup has to be redone.
>
> M7 (#62). Still as the recruiter, use the status dropdown to go through Under Review, Interview, Offered and Rejected, one at a time. Expected: each change sticks, and Status history lists them in order. Log out and sign in as the job seeker. Under My applications, open Status history. Expected: the same sequence. Stop the server (Ctrl+C), run `npm run dev` again, sign in and check that the history is still there.
>
> I'd say about 40 minutes, not 30. [...] Thirty minutes is possible if nothing fails, but the extra buffer means you won't have to ask him to wait again.
>
> That's Vim asking for a merge message. The default message is fine, so you just need to save and close it: press Esc, type `:wq`, press Enter.
>
> [Summary of the rest: the prep and M5, M5b and M6 steps; the updates to the acceptance results, this log and the contribution record; the check of this log against `AI_Log/README.md`; a request for my hours and my reflection, which I wrote myself.]
