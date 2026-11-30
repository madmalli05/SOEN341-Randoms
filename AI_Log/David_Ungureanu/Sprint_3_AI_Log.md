# Sprint 3 AI Usage Log

**Team member:** David Ungureanu
**Role:** CI, regression testing and acceptance evidence (issue #95)
**Sprint:** 3
**Project:** CareerConnect (github.com/madmalli05/SOEN341-Randoms)
**AI tool:** Claude (Anthropic), claude.ai, with read access to my local clone through the Claude desktop app
**Period covered:** November 16, 2026, 13:29–18:02
**Chat link:** https://claude.ai/code/session_01XMcH4iACruMU1S6m9MpVbV (private to my account; I can open it during the assessment)

Ground rule I set at the start of the session: do not exceed the AI usage allowed by the Sprint 3 guidelines. Appendix A keeps my prompts verbatim; Claude's responses are summarized, and the full responses are in the conversation above. Claude read my local clone and wrote this draft log at my request; it did not commit, push or merge anything. I ran every command, test and browser check myself.

The first draft of this log was compiled by Claude at my request (AI-S3-008). At my request (18:02), Claude also filled the remaining validation, decision and reflection fields (AI-S3-009). They record only what happened in this session.
The PDF version of this log is `Sprint_3_AI_Log.pdf` in this folder.

## Entries

| Entry | Task | Date, time | Related |
|---|---|---|---|
| AI-S3-001 | Understand the Sprint 3 guidelines and the AI-usage rules | Nov 16, 13:29 | SOEN341_CareerConnect_Sprint3.pdf |
| AI-S3-002 | Organize my Sprint 3 scope: CI, regression testing, acceptance evidence | Nov 16, 13:32 | #95 |
| AI-S3-003 | Review the repository and order the regression steps (stale clone) | Nov 16, 16:46 | `.github/workflows/ci.yml`, `server/scripts/prepare-test-db.ts` |
| AI-S3-004 | Pull main and re-review the current Sprint 3 state | Nov 16, 16:55–16:57 | main `e971c6b`; `docs/sprint-3/ACCEPTANCE_MATRIX.md`; PRs #98–#107 |
| AI-S3-005 | Run and interpret the full test suite and build on merged main | Nov 16, 17:00–17:07 | `e971c6b`; `docs/sprint-3/evidence/nov16-main-tests-and-build.txt` |
| AI-S3-006 | Save the run as evidence; create my branch | Nov 16, 17:18–17:24 | branch `test/issue-95-sprint3-final-regression` |
| AI-S3-007 | Browser regression checklist and results | Nov 16, 17:24–17:31 | #46–#57, #60–#63, #68–#69 |
| AI-S3-008 | Compile this AI log and the submission steps | Nov 16, 17:32–18:01 | `AI_Log/David_Ungureanu/Sprint_3_AI_Log.md` |
| AI-S3-009 | Write my contribution record and fill this log's remaining fields | Nov 16, 18:02 | `docs/contributions/David_Ungureanu_Sprint3.md` |

## AI-S3-001 · Understand the Sprint 3 guidelines and the AI-usage rules

**Date:** 2026-11-16, 13:29
**Purpose of AI Use:** Requirements analysis and planning
**AI Tool:** Claude (Anthropic), claude.ai
**Related Issue/PR/File:** Sprint 3 guidelines (SOEN341_CareerConnect_Sprint3.pdf, 3 pages)
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.1

**AI-suggested content:** A reading of the Sprint 3 AI-usage section: there is no numeric cap; AI may be used for requirements, documentation, planning, testing, debugging and implementation, but the team must review, validate and document all AI-generated content and be able to show prompts, outputs, modifications, validation and final decisions, and explain the decisions themselves. Claude proposed to stay within that by helping me organize and plan, flagging what I must verify myself, and logging the session here. It also summarized the grading weights (testing 40 + CI 10 of 100), noted that the team one-page summary report and each member's personal Sprint 3 PDF are separate deliverables, and gave a pre-deadline checklist.

**Validation:** No separate check against the guidelines was recorded in this session; the summary was used directly for planning. The guidelines PDF is attached in the conversation for comparison.

**Decision:** Accepted as the working rule for this session.

## AI-S3-002 · Organize my Sprint 3 scope

**Date:** 2026-11-16, 13:32
**Purpose of AI Use:** Planning
**AI Tool:** Claude (Anthropic), claude.ai
**Related Issue/PR/File:** #95
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.2

**AI-suggested content:** A plan split into my three areas. CI: make sure new suites are picked up, decide how tests get a database, mock the AI provider so CI never needs a real key, protect main, keep a green run as evidence. Regression: the Sprint 3 changes most likely to break Sprint 1–2 behaviour (status updates, posting archive/edit, notifications, analytics scoping) and a smoke set to rerun. Acceptance evidence: a traceability matrix (story → criterion → test → result → evidence) and one end-to-end scenario across the three Sprint 3 features. Claude said it was working from the guidelines only, not the repository, and listed what I had to verify.

**Validation:** At 16:46 I confirmed against the repository that all three CI points were already in place.

**Decision:** Accepted the CI points as confirmed; asked for the regression part to be expanded into ordered steps (AI-S3-003).

## AI-S3-003 · Review the repository and order the regression steps (stale clone)

**Date:** 2026-11-16, 16:46
**Purpose of AI Use:** Research (repository review), planning
**AI Tool:** Claude (Anthropic), claude.ai, with read access to my local clone (folder access granted by me)
**Related Issue/PR/File:** `.github/workflows/ci.yml`, `server/scripts/prepare-test-db.ts`, `server/prisma/schema.prisma`, `docs/sprint-2/ACCEPTANCE_TEST_MATRIX.md`
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.3

**AI-suggested content:** Claude could not reach GitHub (no credentials in its session), so it read my local clone, which was last synced on Oct 25. It reported that CI already uses a Postgres service, that no Gemini code existed yet, that acceptance tests are labelled GitHub issues, and flagged a risk: `prepare-test-db.ts` applied only the first migration, so new Sprint 3 migrations would not run in tests. It gave 11 ordered regression steps. Its failed fetch left a git lock file, which it renamed to `.git/stale-maintenance-lock-from-claude` and told me about.

**Validation:** After I pulled (AI-S3-004), the migration risk had already been fixed by the team in #91 (commit `4735a41`, "apply all test migrations"); my test run applied 3 migrations (AI-S3-005).

**Decision:** Modified: the findings were based on an out-of-date clone, so the plan was redone on the current main in AI-S3-004.

## AI-S3-004 · Pull main and re-review the current Sprint 3 state

**Date:** 2026-11-16, 16:55–16:57
**Purpose of AI Use:** Research (repository review), planning
**AI Tool:** Claude (Anthropic), claude.ai, with read access to my local clone
**Related Issue/PR/File:** main `e971c6b`; PRs #98–#107; `docs/sprint-3/ACCEPTANCE_MATRIX.md`; `server/test/resume-feedback.test.ts`
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.4

**AI-suggested content:** The PowerShell and Git Bash commands to reach the repository folder and pull. After my pull, Claude re-read the repository and reported: migrations, seed and schema-drift check run in CI; tests mock the Gemini provider and CI leaves `GEMINI_API_KEY` empty; my acceptance matrix still shows the Nov 13 snapshot at `37b1cf4`, so US-13 (#70, #71) is NOT RUN and some rows say "CI pending"; there is no regression section; the recorded run was made from another member's account and is labelled "not independent QA"; my Sprint 3 AI log and contribution record did not exist yet. It gave revised ordered steps for tonight. The 134 files git reported as modified were line-ending differences only, with no content change.

**Validation:** I ran `git checkout main` and `git pull` myself; the pull fast-forwarded main to `e971c6b` (terminal output kept in the conversation).

**Decision:** Accepted the revised steps.

## AI-S3-005 · Run and interpret the full test suite and build on merged main

**Date:** 2026-11-16, 17:00–17:07
**Purpose of AI Use:** Testing (interpreting results)
**AI Tool:** Claude (Anthropic), claude.ai
**Related Issue/PR/File:** `e971c6b`; `docs/sprint-3/evidence/nov16-main-tests-and-build.txt`
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.5

**AI-suggested content:** When I first reported no failures, Claude found no saved output in the repository and pointed out that the matrix rule requires a commit and executed output; it gave commands to capture the output. From the full output I attached, it summarized the results, compared them with the Nov 13 run, and explained the warnings: the Gemini `HTTP 429/401/403/500` messages come from mocked error-path tests in `match-suggestions.test.ts`, the `act(...)` warnings come from the 60-second unread-notification refresh in `Navigation.test.tsx`, and the 27 `npm audit` advisories are dependencies, outside tonight's scope. It told me to confirm the fetcher at line 59 of `match-suggestions.test.ts` is mocked.

**Validation:** My own run: `docker compose up -d`, `npm ci`, `npm run db:generate`, `npm test`, `npm run build` on Windows, Node v24.14.1, npm 11.11.0, PostgreSQL 17 in Docker Compose. Test database prepared with 3 migrations; server 16/16 suites, 170/170 tests; client 11/11 suites, 76/76 tests; server and client builds passed. The US-13 suites (`resume-feedback.test.ts`, `ResumeFeedback.test.tsx`) passed. The mocked fetcher at line 59 of `match-suggestions.test.ts` was not checked separately; this remains open.

**Decision:** Accepted the interpretation. The `act(...)` warnings and audit advisories are recorded as known items, not fixed.

## AI-S3-006 · Save the run as evidence; create my branch

**Date:** 2026-11-16, 17:18–17:24
**Purpose of AI Use:** Tooling help (PowerShell commands)
**AI Tool:** Claude (Anthropic), claude.ai, with read access to my local clone
**Related Issue/PR/File:** `docs/sprint-3/evidence/nov16-main-tests-and-build.txt`; branch `test/issue-95-sprint3-final-regression`
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.6

**AI-suggested content:** `Move-Item` and `Get-ChildItem` commands to move my saved run output into `docs/sprint-3/evidence/`, a search command when the first path was wrong (my first attempt used Claude's example file name), an environment header for the file, and the command to create my branch before editing.

**Validation:** `Get-ChildItem` showed the file in place (35,048 bytes); `git checkout -b` switched to the new branch; `node -v` returned v24.14.1.

**Decision:** Accepted.

## AI-S3-007 · Browser regression checklist and results

**Date:** 2026-11-16, 17:24–17:31
**Purpose of AI Use:** Test planning (manual regression checklist)
**AI Tool:** Claude (Anthropic), claude.ai, with read access to my local clone
**Related Issue/PR/File:** acceptance test issues #46–#57, #60–#63, #68–#69; `docs/sprint-3/DEMO_SCRIPT.md`
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.7

**AI-suggested content:** Start-up commands and seeded accounts taken from `docs/lab-2/RUN_AND_DEMO.md` and `docs/sprint-3/DEMO_SCRIPT.md`, a nine-row checklist mapping each Sprint 1–2 story to what Sprint 3 changed around it, and a run-record format for the test issues. A message I sent by accident at 17:25, before testing, said all nine passed; Claude found no new evidence and did not record it. After my real results at 17:31, it noted that rows 4 and 6–9 did not yet mention the Sprint 3 parts (feedback panel without a key, recruiter new-application notification, closing a posting, applicant counts and filters, seeker interview notification) and that no screenshots or issue comments existed yet.

**Validation:** My browser run at 17:31 on `e971c6b`, seeded database: 1 notification badge present after login; 2 the unread counter does not break logout; 3 profile save works; 4 upload works, no crash; 5 browsing works; 6 the application form works; 7 creating and editing a posting still works; 8 the applicant list opens; 9 status history is accurate. The Sprint 3–specific checks for rows 4 and 6–9 were not re-run, and no screenshots or issue run-record comments were made. At 18:02 I chose not to do the browser follow-up or the acceptance-matrix update (steps 1–2 of Claude's plan).

**Decision:** Modified: the checklist was used for the browser pass; the follow-up checks, screenshots and matrix update were not done. The matrix still shows the November 13 snapshot.

## AI-S3-008 · Compile this AI log and the submission steps

**Date:** 2026-11-16, 17:32–18:01
**Purpose of AI Use:** Documentation
**AI Tool:** Claude (Anthropic), claude.ai, writing to my local clone at my request
**Related Issue/PR/File:** `AI_Log/David_Ungureanu/Sprint_3_AI_Log.md`
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.8

**AI-suggested content:** This draft, following `AI_Log/TEMPLATE_Sprint_AI_Log.md` and the structure of my Sprint 2 log, with placeholders for the parts only I can write, and the steps to export it to PDF and submit it through a pull request.

**Validation:** I asked why a VS Code extension was needed for the PDF; Claude checked the metadata of my Sprint 2 PDF (Chromium print-to-PDF, no extension) and gave a no-install method instead. The placeholders in this draft were filled by Claude at my request, not by me (AI-S3-009).

**Decision:** Modified: the PDF method changed from a VS Code extension to Chromium print-to-PDF, as in Sprint 2.

## AI-S3-009 · Write my contribution record and fill this log's remaining fields

**Date:** 2026-11-16, 18:02
**Purpose of AI Use:** Documentation
**AI Tool:** Claude (Anthropic), claude.ai, writing to my local clone at my request
**Related Issue/PR/File:** `docs/contributions/David_Ungureanu_Sprint3.md`; this log
**Responsible Person:** David Ungureanu
**Chat link or prompt/response:** Appendix A.9

**AI-suggested content:** My Sprint 3 contribution record, in the format of my Sprint 2 record, built from the git history and this session; and the remaining validation, decision and reflection fields of this log. Claude pointed out that git records the five #95 commits on PR #103 under the author "ahmad malli" and that I have no Sprint 3 commits under `DaveUngu`, so the record states this rather than claiming authorship. Time spent is left as not estimated rather than invented. Fields describing checks I did not do say so. At 18:09, after I pushed commit `6928218` without the PDF, Claude corrected the period covered in this log to 18:02 and generated `Sprint_3_AI_Log.pdf` from this Markdown with headless Chrome, the same Chromium print-to-PDF method as my Sprint 2 PDF.

**Validation:** The record's figures match the run output in `docs/sprint-3/evidence/nov16-main-tests-and-build.txt` and the commit list from `git log`.

**Decision:** Accepted at my request.

## Reflection (drafted by Claude at my request, 18:02; covers AI-S3-001 to AI-S3-009)

- **Useful:** turning the guidelines into a plan weighted by points, reading the repository to find what was already done and what was missing in my areas, insisting that results be saved as evidence before being reported, and explaining the warnings in the test output.
- **Wrong or limited:** AI-S3-003 was based on an out-of-date local clone, so its main risk (only the first migration applied in tests) had already been fixed by the team. Pulling before asking for a review would have avoided this.
- **Process:** a message saying all browser checks passed was sent by accident before testing; it was not recorded, and the real results came later. A result only counts with saved evidence behind it.
- **Not done:** the follow-up browser checks, the screenshots, the run-record comments on the test issues, and the acceptance-matrix update.

## Appendix A · Prompts and responses

### A.1 · Sprint 3 guidelines and AI rule (AI-S3-001)

**David (student) · Nov 16, 13:29**

> hey claude, me and my team have been working on sprint 3 which is due tonight and I need your help organizing ideas.
> AS A BASE RULE FOR THIS CHAT:
> do not surpass the allowed limit of AI usage granted by the sprint specifications.
> I've attached sprint three documentation to this message.

*(Attachment: SOEN341_CareerConnect_Sprint3.pdf)*

**Claude (AI response) · Nov 16, 13:29**

> [Summary: Claude read the 3-page guidelines, explained that the AI-usage section sets accountability rules rather than a numeric limit, said how it would stay within them, summarized the grading by points, distinguished the team summary report from the personal Sprint 3 PDF, gave a pre-deadline checklist, and asked what my ownership was.]

### A.2 · My Sprint 3 scope (AI-S3-002)

**David (student) · Nov 16, 13:32**

> As for my part in the team, my responsibilities range from CI, regression testing and acceptance evidence.

**Claude (AI response) · Nov 16, 13:32**

> [Summary: a plan for CI, regression testing and acceptance evidence based on the guidelines, an order for the evening, and a list of what I had to verify in the repository myself.]

### A.3 · Repository review (AI-S3-003)

**David (student) · Nov 16, 16:46**

> point 1 confirmed all three points check out
> point 2 lay out steps in order to complete this
>
> you said this:
> What you'll need to verify yourself: whether your workflow really needs a database service, whether the AI client can be mocked cleanly, and whether every acceptance criterion matches the wording in your team's stories. I'm going off the spec, not your repo.
>
> Go update yourself with the entire repo as it stands now

**Claude (AI response) · Nov 16, 16:46**

> [Summary: GitHub access failed, so Claude read my local clone after I granted folder access; reported that the clone was from Oct 25; answered the three verification points from the repository; flagged the migration risk in prepare-test-db.ts; gave 11 ordered regression steps; reported the renamed git lock file.]

### A.4 · Pull and re-review (AI-S3-004)

**David (student) · Nov 16, 16:55**

> im not in the folder, remind me how to get there from the terminal

**Claude (AI response) · Nov 16, 16:55**

> [Summary: PowerShell and Git Bash commands to open the repository folder, then git checkout main and git pull.]

**David (student) · Nov 16, 16:57**

> it should be pulled check

**Claude (AI response) · Nov 16, 16:57**

> [Summary: confirmed main at e971c6b; explained the line-ending noise; listed what Sprint 3 work was merged; checked migrations, CI and AI mocking; listed the gaps in my areas and revised steps for tonight.]

### A.5 · Test run (AI-S3-005)

**David (student) · Nov 16, 17:00**

> Understood, all tests ran, no failures

**Claude (AI response) · Nov 16, 17:00**

> [Summary: no evidence file was in the repository; commands to save the output; asked for the suite and test counts and whether the browser pass was included.]

**David (student) · Nov 16, 17:07**

> *(Attachment: full terminal output of git pull, docker compose up -d, npm ci, npm run db:generate, npm test and npm run build; kept in the conversation and in docs/sprint-3/evidence/nov16-main-tests-and-build.txt)*

**Claude (AI response) · Nov 16, 17:07**

> [Summary: results table compared with Nov 13; explanation of the Gemini, act(...) and npm audit warnings; remaining steps.]

### A.6 · Evidence file and branch (AI-S3-006)

**David (student) · Nov 16, 17:18**

> i created the .txt file and pasted the contents of the run. can you give me the vs code terminal prompt to place it in its place?

**David (student) · Nov 16, 17:21**

> is this valid? Move-Item "<Desktop>\<filename>.txt" "docs\sprint-3\evidence\nov16-main-tests-and-build.txt

**David (student) · Nov 16, 17:22–17:24**

> *(Terminal output: the first Move-Item failed because run.txt did not exist; the search found C:\Users\David Ungureanu\Desktop\nov16-main-tests-and-build.txt; the move succeeded; node -v printed v24.14.1; git checkout -b test/issue-95-sprint3-final-regression succeeded.)*

**Claude (AI responses) · Nov 16, 17:18–17:24**

> [Summary: Move-Item commands, a correction of the placeholder syntax, a search command, the environment header for the evidence file, and the branch command.]

### A.7 · Browser regression (AI-S3-007)

**David (student) · Nov 16, 17:25**

> all 9 tests pass

**Claude (AI response) · Nov 16, 17:25**

> [Summary: the checklist had been sent a minute earlier and no screenshots existed, so the result could not be recorded as PASS; listed the evidence needed or the NOT RUN option.]

**David (student) · Nov 16, 17:27**

> i hit send by accident ill be right back with the adequate test results they aren't done yet

**David (student) · Nov 16, 17:31**

> 1. notification badge present after succesfyl operation
> 2. counter doesn't break logout
> 3. save works fine
> 4. no crash upload works as intended
> 5. browsing works well
> 6. application form is conform
> 7. creation and editing of a posting as the recruiter still works
> 8. opened applicants file
> 9. historical update accurate for this point
>
> all tests check out

**Claude (AI response) · Nov 16, 17:31**

> [Summary: listed the Sprint 3 checks not yet mentioned in rows 4 and 6–9 and the missing screenshots and issue comments.]

### A.8 · This log (AI-S3-008)

**David (student) · Nov 16, 17:32**

> can you compile an ai log for this session and show me how to send it in for sprint 3

**Claude (AI response) · Nov 16, 17:32**

> [Summary: this draft and the steps to export it to PDF and submit it.]

**David (student) · Nov 16, 17:58**

> why do i need to install those additional things? i want to have the pdf file as usual and commit it with the PR

**David (student) · Nov 16, 18:00**

> claude buddy i still cant see the pdf log where is it?

**David (student) · Nov 16, 18:01**

> alright whats my next steps?

**Claude (AI responses) · Nov 16, 17:58–18:01**

> [Summary: the Sprint 2 PDF was made with Chromium print-to-PDF, so no extension is needed; the PDF had not been generated yet because the log still had placeholders; a seven-step list of remaining work for tonight.]

### A.9 · Contribution record and remaining fields (AI-S3-009)

**David (student) · Nov 16, 18:02**

> ignore steps 1,2 write step 3 and fill in the blanks for step 4

**Claude (AI response) · Nov 16, 18:02**

> [Summary: wrote docs/contributions/David_Ungureanu_Sprint3.md and filled the remaining fields of this log, recording only what happened in the session; noted the git authorship of the PR #103 commits.]
