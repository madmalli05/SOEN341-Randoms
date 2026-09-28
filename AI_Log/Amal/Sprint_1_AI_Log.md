# Amal - Sprint 1 AI usage log

Project: CareerConnect. Responsible person: Amal. Tool: ChatGPT Work / Codex with GitHub connector, terminal execution, browser-access attempt and PDF generation.

## Entry AI-AMAL-001 - Independent setup and acceptance contribution

Date: 2026-09-27 America/Toronto (execution evidence dated 2026-09-28 UTC). This entry covers only this actual session. No earlier Sprint 1 AI work, dates, meetings, hours, human approvals or personal reflections are inferred.

Purpose: preserve Amal's verified manual results, independently inspect current main and issues #1-4, execute accessible remaining checks, document limitations and setup corrections, and prepare a focused reviewable contribution.

Related work: issues #1-4, #20, #21 and newly filed [#31](https://github.com/madmalli05/SOEN341-Randoms/issues/31); branch `docs/issue-4-amal-acceptance`; `docs/sprint-1/AMAL_MANUAL_ACCEPTANCE.md`; `docs/contributions/Amal_Sprint1.md`; evidence under this folder. The PR containing this file is the review artifact; no team approval is claimed.

## Complete substantive user prompt

The following reproduces the actual task prompt with whitespace/HTML transport formatting normalized. No additional user prompt or earlier conversation is represented as part of this contribution.

> am Amal, a late-joining member of the CareerConnect Sprint 1 team. Complete an independent setup and acceptance-testing contribution in https://github.com/madmalli05/SOEN341-Randoms . Work autonomously without asking me to coordinate with teammates or waiting for future changes. Read repository instructions, current main, setup guidance, and issues #1-4. Your ownership: - docs/sprint-1/AMAL_MANUAL_ACCEPTANCE.md - AI_Log/Amal/ (reuse an existing verified personal folder if present) - docs/contributions/Amal_Sprint1.md Tasks: 1. Use a fresh checkout of current main and record the SHA, environment, prerequisites, and exact setup commands. Verify whether the documented setup works. 2. Run the application and perform browser acceptance tests if browser tooling is available. Cover profile editing and validation; resume upload/list/delete; supported/unsupported file types; oversized-file handling; and behavior after reload/restart. 3. Test registration/login/logout only if implemented in this snapshot. Otherwise record them as unavailable. 4. Use synthetic data and test files. Record expected versus actual results and useful screenshots where possible. Never mark a test passed without executing it. If browser access is unavailable, perform accessible checks and label UI tests not executed with the reason. 5. Write AMAL_MANUAL_ACCEPTANCE.md with reproducible steps, evidence, tested SHA, findings, and precise proposed setup-document corrections. Do not directly edit application code or the README. 6. Create or reuse issues for confirmed defects if permitted. Include reproduction steps, expected/actual behavior, and the tested SHA. Avoid duplicates. 7. Create a genuine AI log for this actual contribution, with purpose, tool, actual prompts, relevant responses or chat links, summary, validation, decision, reflection, and responsible person. Generate its matching PDF. Do not imply earlier Sprint 1 work occurred. 8. Write my personal contribution record with actual testing and issue/PR evidence. Do not invent hours or dates. Create a focused branch and PR if permitted. Do not merge, self-approve, edit shared planning files, or prepare the final Moodle package. If publishing is unavailable, provide completed local files. Finish with completed tests, findings, PR/file links, and specific unperformed checks. Complete all accessible work in this run. have already performed the following work myself. Do not claim to have performed it again or fabricate evidence. Continue from these verified results: tested SHA `6db0f6a6c3dff1630b44e17c4d3431d869bc1762`; macOS; Node v24.21.0; npm 11.19.0; `npm install` succeeded; `npm run dev` succeeded; profile save, required-field validation, PDF upload, DOCX upload, and resume deletion were manually tested successfully. Any remaining tests must actually be executed before being marked passed.

The user also selected the GitHub plugin and instructed that its available skills/tools be used.

## Relevant actual AI responses

Initial response:

> I'll inspect main and issues #1-4, keep your verified results separate from checks I execute, and prepare the acceptance report, AI log and PDF, and contribution record. I'll also check whether the available GitHub access supports publishing issues and a PR.

Execution update:

> The snapshot comparison shows no application-code changes since your tested SHA. Installation succeeded here, but `npm run dev` hit an environment permission error in the `tsx` watcher, and the browser blocked localhost access. I'm checking the build and remaining API cases separately; browser-only checks will be marked not executed.

Results update:

> All 10 additional API checks passed: whitespace and length validation, resume metadata listing, unsupported-type rejection, upload-size boundaries, repeat reads, and an actual server-process restart. The six existing tests and production build also passed. No application defect was confirmed. I've restored a fresh shallow checkout and verified its commit and tree hashes against GitHub; the report will explain that retrieval method and the browser-access limitation.

These response excerpts normalize typography only. The full relevant generated outputs are the acceptance report, contribution record, check script, raw results, and issue #31. No stable chat URL was available, so none is fabricated.

## AI-suggested content and summary

The assistant drafted the acceptance matrix, reproducible additional API checks, provenance separation, proposed prerequisite/troubleshooting wording, documentation-defect issue, and contribution record. It used an API-restored shallow checkout when terminal Git lacked credentials. It inspected current-main source and GitHub issues rather than assuming that the supplied older SHA remained current.

Only the new script and evidence/documentation were authored; application code, README and shared planning files were not edited. The script stores synthetic profile/resume state as test setup and runs HTTP checks against the compiled unmodified application. It is not a browser test and does not implement a feature.

## Validation performed in this actual session

- Verified every fetched file against its Git blob SHA and verified the reconstructed root tree and original signed commit SHA: `0f5f813a0f2d4447deedaf1c511ef5c595a01a9d`.
- Compared the supplied earlier SHA with current main; the changed-file list contains docs/CI, not application source or dependency manifests.
- Read repository contribution/AI rules, setup guide, test strategy and issues #1-4. No existing Amal log folder was present.
- Executed npm install successfully, ran the existing six-test suite successfully, and built both workspaces successfully. These are assistant-executed regression checks, not repeated manual work attributed to Amal.
- Executed the documented dev command and a TMPDIR diagnostic attempt; both failed at tsx IPC with EPERM in this runner. Compiled API startup and health were executed successfully.
- Executed ten additional HTTP checks: health, whitespace-name rejection, headline-length rejection, resume metadata listing, unsupported MIME rejection, sizes one byte below/exactly at/one byte above 5 MiB, repeated reads, and actual process restart/reset. Raw responses and timestamp are preserved in `evidence/api-results.json`.
- Attempted browser access; localhost navigation returned ERR_BLOCKED_BY_CLIENT. No UI result or screenshot was invented. Browser rendering/error feedback/reload checks remain not executed.
- Confirmed authentication is absent by inspecting frontend/backend routes and documented scope; registration/login/logout marked unavailable.
- Compared installed Vite/plugin engine ranges to setup wording. Filed documentation issue #31 after checking all open/closed issues for duplicates. Older Node runtime failure was not claimed.
- Generated the PDF from this Markdown, rendered its pages and inspected the rendered layout. Source/PDF text correspondence was checked during export.

## Decision and modifications

Decision by the assistant during execution: **Modified**. The original full browser/manual testing approach was narrowed to accessible API checks after the observed browser block. The original terminal clone approach was replaced with a cryptographically verified API-restored checkout. Failed dev startup remains explicitly failed in this environment; a working compiled API is not substituted as evidence of a working dev command.

Accepted for this draft: executed test results, source-inspection findings, and the documentation correction supported by package metadata. Rejected: implying earlier AI work, presenting Amal's supplied manual tests as newly performed, marking browser checks passed from API evidence, inventing hours, or declaring production/authentication readiness.

Human acceptance/peer review remains pending. This is an AI-authored record prepared for Amal's review; it does not assert that Amal personally endorsed every generated sentence or wrote the reflection below.

## Reflection (AI-authored for review)

Separating supplied manual evidence from newly executed HTTP checks makes this contribution auditable despite limited browser access. An API test can establish response behavior but cannot establish that users see understandable feedback. The current prototype deliberately resets memory on restart, so losing test data is expected rather than a persistence defect. Setup documentation should specify the toolchain's actual engine range. The main remaining limitation is direct browser acceptance evidence for the new negative and reload scenarios.

Responsible person: Amal. Execution/drafting assistance: ChatGPT Work/Codex. No earlier Sprint 1 contribution, time estimate, team decision, review approval, or final course submission is claimed.

## Entry AI-AMAL-002 - Check newly supplied course brief

Date: 2026-09-27 America/Toronto / 2026-09-28 UTC. Responsible person: Amal. Tool: ChatGPT Work/Codex, local PDF text extraction and GitHub connector.

Purpose: verify the authored acceptance contribution against the official brief supplied while this same task was still active.

Actual input: the user attached `SOEN341_CareerConnect_Project_Sprint1.pdf` with no additional substantive text prompt. The original task above remained the instruction; no new question is fabricated.

Relevant actual AI response: "Draft PR #33 is published with the reports, evidence, and verified PDF. I'll check the Sprint 1 brief you just attached for any requirements that affect this contribution."

AI-suggested content: add a course-brief cross-check to the acceptance report and disclose this additional review in the log. Keep the report focused on individual setup/acceptance evidence, not certification of the whole team's Sprint 1 deliverable.

Validation: extracted all seven pages with `pdftotext -layout`. Compared pages 2-3's required personal PDF and log fields with this log, page 5's individual-contribution rubric with the personal record, and pages 2/4's demonstration and story-provenance requirements with the report's limitations. The brief requires at least two basic features and recommends authentication plus resume/profile; it does not make unavailable authentication a passed test. The ten-story generation/human brainstorming requirements were not performed or claimed as part of this scoped continuation. Regenerated the matching PDF after adding this entry and checked rendered pages.

Decision: Accepted by the assistant for inclusion in the draft; human review remains pending. The attachment did not authorize editing shared planning, inventing past brainstorming, or assembling the final submission.

Reflection (AI-authored for review): a late-arriving brief should be checked against completed evidence, while preserving the distinction between an individual's contribution and team-wide compliance. Related artifact: draft [PR #33](https://github.com/madmalli05/SOEN341-Randoms/pull/33). The source attachment was not modified or committed.
