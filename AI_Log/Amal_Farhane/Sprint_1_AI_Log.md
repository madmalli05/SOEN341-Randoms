# Sprint 1 AI Usage Log

**Team member:** Amal Farhane  
**Sprint:** 1  
**Project:** CareerConnect

This log covers Amal's actual AI-assisted Sprint 1 setup, acceptance testing, documentation, and contribution work. No earlier Sprint 1 AI use is claimed. The reflections below are AI-authored drafts for Amal to check.

---

## Entry AI-001

### Task ID/Title
Sprint 1 profile and resume acceptance testing

### Date
2026-09-27 (America/Toronto; execution evidence recorded 2026-09-28 UTC)

### Purpose of AI Use
AI assistance organized the independent setup and acceptance checks for the profile and resume prototype.

### AI Tool
ChatGPT Work / Codex with GitHub connector and terminal execution

### Related Issue/PR/File
Issues [#3](https://github.com/madmalli05/SOEN341-Randoms/issues/3) and [#4](https://github.com/madmalli05/SOEN341-Randoms/issues/4); `docs/sprint-1/AMAL_TESTING.md`; [PR #33](https://github.com/madmalli05/SOEN341-Randoms/pull/33)

### Responsible Person
Amal Farhane

### Complete Prompt or Chat Link
The task prompt is shown with whitespace formatting and the wording edits requested by Amal. It is not a verbatim transcript. It applies to Entries AI-001 and AI-003.

> I am Amal, a late-joining member of the CareerConnect Sprint 1 team. Complete an independent setup and acceptance-testing contribution in https://github.com/madmalli05/SOEN341-Randoms . Work autonomously without asking me to coordinate with teammates or waiting for future changes. Read repository instructions, current main, setup guidance, and issues #1-4. Your ownership: - docs/sprint-1/AMAL_MANUAL_ACCEPTANCE.md - AI_Log/Amal/ (reuse an existing verified personal folder if present) - docs/contributions/Amal_Sprint1.md Tasks: 1. Use a fresh checkout of current main and record the SHA, environment, prerequisites, and exact setup commands. Verify whether the documented setup works. 2. Run the application and perform browser acceptance tests if browser tooling is available. Cover profile editing and validation; resume upload/list/delete; supported/unsupported file types; oversized-file handling; and behavior after reload/restart. 3. Test registration/login/logout only if implemented in this snapshot. Otherwise record them as unavailable. 4. Use synthetic data and test files. Record expected versus actual results and useful screenshots where possible. Never mark a test passed without executing it. If browser access is unavailable, perform accessible checks and label UI tests not executed with the reason. 5. Write AMAL_MANUAL_ACCEPTANCE.md with reproducible steps, evidence, tested SHA, findings, and precise proposed setup-document corrections. Do not directly edit application code or the README. 6. Create or reuse issues for confirmed defects if permitted. Include reproduction steps, expected/actual behavior, and the tested SHA. Avoid duplicates. 7. Create a genuine AI log for this actual contribution, with purpose, tool, actual prompts, relevant responses or chat links, summary, validation, decision, reflection, and responsible person. Generate its matching PDF. Do not imply earlier Sprint 1 work occurred. 8. Write my personal contribution record with actual testing and issue/PR evidence. Do not invent hours or dates. Create a focused branch and PR if permitted. Do not merge, self-approve, edit shared planning files, or prepare the final Moodle package. If publishing is unavailable, provide completed local files. Finish with completed tests, findings, PR/file links, and specific unperformed checks. Complete all accessible work in this run. have already performed the following work myself. Do not claim to have performed it again or fabricate evidence. Continue from these verified results: tested SHA `6db0f6a6c3dff1630b44e17c4d3431d869bc1762`; macOS; Node v24.21.0; npm 11.19.0; `npm install` succeeded; `npm run dev` succeeded; profile save, required-field validation, PDF upload, DOCX upload, and resume deletion were manually tested successfully. Any remaining tests must actually be executed before being marked passed.

### Relevant AI Response
The assistant said it would inspect main and issues #1–4, keep Amal's verified results separate from its own checks, and prepare the report and records. It later reported that installation succeeded, `npm run dev` failed with a runner-specific `tsx` IPC permission error, localhost browser access was blocked, and ten additional API checks passed. The acceptance report contains the executed-case matrix and limitations.

### AI-Suggested Content
Profile validation, resume metadata listing, unsupported MIME and upload-size boundary tests, repeat API reads, and a real server restart. It suggested labeling browser-only checks unexecuted where the browser could not reach the app.

### Validation
Amal supplied prior manual success at `6db0f6a6c3dff1630b44e17c4d3431d869bc1762` on macOS / Node v24.21.0 / npm 11.19.0: `npm install`, `npm run dev`, profile save, required-field validation, PDF and DOCX upload, and resume deletion. The assistant did not repeat or take credit for those manual actions. At current-main SHA `0f5f813a0f2d4447deedaf1c511ef5c595a01a9d`, it executed installation, six existing tests, both builds, and ten HTTP/API checks using synthetic data. `npm run dev` failed in its Linux runner; the compiled API ran. Browser navigation returned `ERR_BLOCKED_BY_CLIENT`, so current-session UI list/error/reload checks were not executed. Registration/login/logout were unavailable in the inspected snapshot.

### Decision
Modified before use. Only executed checks were marked passed in the acceptance report; browser checks were marked not executed.

### Reflection
The test record distinguishes observed UI results supplied by Amal from later API observations. API responses alone cannot confirm visible browser feedback. This reflection is an AI-authored draft for Amal to check.

---

## Entry AI-003

### Task ID/Title
Acceptance evidence and contribution documentation

### Date
2026-09-27 (America/Toronto; publication on 2026-09-28 UTC)

### Purpose of AI Use
AI assistance drafted Amal's acceptance report, contribution record, issue, and personal AI-use disclosure from available evidence.

### AI Tool
ChatGPT Work / Codex with GitHub connector

### Related Issue/PR/File
- `docs/sprint-1/AMAL_TESTING.md`
- [Issue #31](https://github.com/madmalli05/SOEN341-Randoms/issues/31)
- [PR #33](https://github.com/madmalli05/SOEN341-Randoms/pull/33)
- `AI_Log/Amal_Farhane/Sprint_1_AI_Log.md`

### Responsible Person
Amal Farhane

### Complete Prompt or Chat Link
The task prompt shown under Entry AI-001 also covered this documentation work. There was no separate earlier prompt for this entry.

### Relevant AI Response
The assistant prepared a report that attributes earlier manual tests to Amal, records newly executed API checks separately, and marks inaccessible browser checks unexecuted. It drafted a personal contribution record and filed issue #31 after comparing documented Node prerequisites with installed Vite engine metadata. It published PR #33, which was subsequently merged by another GitHub action; the assistant did not merge or approve it.

### AI-Suggested Content
Include both tested SHAs and environments, exact setup outcomes, expected versus actual results, proposed Node prerequisite wording, issue and PR links, and explicit limits on what the evidence establishes.

### Validation
Compared the report with the actual command outputs, API observations, repository instructions, issues #1–4, and the supplied course brief. The setup wording mismatch was checked against installed Vite and React-plugin engine ranges (`^20.19.0 || >=22.12.0`); no failed older-Node run was claimed. The report explicitly records the browser access failure and absence of authentication. Team or TA approval is not claimed.

### Decision
Modified before use. The draft keeps provenance and limitations visible; Amal remains responsible for checking the draft.

### Reflection
Keeping the acceptance result, individual contribution, and AI disclosure in separate records makes each assertion easier to trace. This reflection is an AI-authored draft for Amal to check.
