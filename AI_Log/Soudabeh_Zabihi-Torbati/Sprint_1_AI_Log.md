# Sprint 1 AI Usage Log

**Team member:** Soudabeh Zabihi-Torbati (GitHub `soudabehzt`)  
**Sprint:** 1  
**Project:** CareerConnect

This log covers only the AI use behind Soudabeh's Sprint 1 evidence audit. No earlier Sprint 1 AI use is claimed. Soudabeh joined after the initial role distribution (Meeting 01).

## Entry AI-001

**Task ID/Title:** Sprint 1 evidence and submission-readiness audit (first attempt, blocked)  
**Date:** Not stated in the transcript. That session reported the repository access failure "at 23:49 UTC".  
**Purpose of AI Use:** Start an independent audit of the team repository and set up GitHub access.  
**AI Tool:** Claude (a chat session before the Claude Code session in AI-002; exact product and model not recorded in the transcript)  
**Related Issue/PR/File:** #21 (TASK-06), #24 (TASK-09); this PR  
**Responsible Person:** Soudabeh Zabihi-Torbati

### Complete prompt or chat link

No stable chat link is available. The complete task prompt was identical to the first prompt quoted in AI-002. The follow-up message Soudabeh sent in that session, as shown in the transcript, was:

```text
Homebrew 6.0.15
```

### Relevant AI response

```text
The audit is blocked because I couldn't read the repository. None of the 27
requirement rows could be verified, and no main SHA was pinned. No branch or
PR was created.
[...] GitHub stopped accepting your normal account password for git clone in
Terminal. It wants a login token instead. The easiest fix is the GitHub CLI
[...] brew install gh / gh auth login [...] Whichever way you do it, don't
paste any password or token into this chat.
```

### AI-suggested content

The session could not reach the private repository. It marked every repository-dependent row as inaccessible, produced local draft files, and walked Soudabeh through installing the GitHub CLI and logging in with a browser (`gh auth login`), so that no password or token was pasted into the chat.

### Validation

Soudabeh followed the steps. Afterwards `gh auth status` showed her logged in as `soudabehzt`, and the repository was cloned to her Desktop. The local drafts from that session were **not** used. Every file in this PR was written fresh in AI-002 against the actual repository.

### Decision

**Modified.** The access guidance was accepted. The blocked-audit drafts were replaced.

### Reflection

Being told explicitly that every row was inaccessible, rather than seeing guessed results, made it clear that the first attempt proved nothing about the repository.

## Entry AI-002

**Task ID/Title:** Sprint 1 personal evidence audit, checklist items, AI log, and contribution record  
**Date:** 2026-09-27 (EDT; work ran about 20:06–20:30 EDT, 00:06–00:30 UTC on 2026-09-28)  
**Purpose of AI Use:** Audit Soudabeh's evidence on a pinned `main` SHA and prepare her own Sprint 1 records.  
**AI Tool:** Claude Code (model Claude Opus 5.5) in the Claude desktop app, with read-only `git` and GitHub CLI (`gh`) queries  
**Related Issue/PR/File:** #16, #21, #24; `docs/sprint-1/SOUDABEH_EVIDENCE_AUDIT.md`; `docs/sprint-1/SUBMISSION_CHECKLIST.md`; `docs/contributions/Soudabeh_Sprint1.md`; this folder  
**Responsible Person:** Soudabeh Zabihi-Torbati

### Complete prompt or chat link

No stable chat link is available from inside the Claude Code session. The prompts, verbatim:

Prompt 1 (task brief):

```text
I am Soudabeh, a late-joining member of the CareerConnect Sprint 1 team. Complete an independent evidence and submission-readiness audit in https://github.com/madmalli05/SOEN341-Randoms.
Work autonomously without asking me to coordinate with teammates or waiting for future changes. Read current main, repository instructions, and the official Sprint 1 brief if available. If the official brief is unavailable, clearly label the audit as based on repository requirements rather than claiming official compliance.
Your ownership:
- docs/sprint-1/SOUDABEH_EVIDENCE_AUDIT.md
- docs/sprint-1/SUBMISSION_CHECKLIST.md
- AI_Log/Soudabeh/ (reuse an existing verified personal folder if present)
- docs/contributions/Soudabeh_Sprint1.md
Tasks:
1. Audit a fixed current-main SHA. Build a requirement-to-evidence table with exact paths/links, responsible owner, and status: verified, present but incomplete, missing, or inaccessible.
2. Check the README requirements; backlog/story records; priorities, estimates, assignments, dates and capacity; workflow/review evidence; meeting minutes; contributions; and demonstrated Sprint 1 features.
3. Check personal AI logs for all seven members: Ahmad, Maliheh, Haroune, Tudor, David, Amal, and Soudabeh. Inspect available Markdown/PDF pairs for matching content and required activity fields. Distinguish actual prompts/responses from placeholders or reconstructed examples. Report deficiencies without rewriting anyone else's history.
4. Check that original AI stories and independent team brainstorming remain separately documented with decision evidence.
5. Inspect available CI, demo, and acceptance reports. Cite their tested commits; do not treat a report for another commit as proof of the final snapshot or claim you performed its tests.
6. Find the existing Project link and evaluator-access evidence if available. Mark inaccessible permissions as unverified; do not change permissions or create a Project.
7. Update SUBMISSION_CHECKLIST.md using only verified evidence, with precise remaining items and owners. Work not yet merged must remain pending for main.
8. Describe the submission contents supported by the official brief. Do not interpret "Meeting Minutes 1.0," "Organization and Presentation 1.0," and "Project Demo 1.0" rubric marks as proof of separate upload slots. Exact Moodle slots/deadlines require actual Moodle evidence.
9. If CareerConnect_Sprint1_Submission.txt is available, verify its team names and repository before treating it as usable. The previously shared sample referred to another team; do not reuse that content for this team.
10. Create my genuine AI log for this audit, including purpose, tool, actual prompts, relevant responses or chat links, summary, validation, decision, reflection, and responsible person. Generate the matching PDF and my personal contribution record. Do not invent prior participation, hours, or dates.
Create a focused branch and PR if permitted. Do not merge, self-approve, edit other members' files, prepare the final README/submission document, or upload to Moodle. If publishing is unavailable, provide completed local files.
Finish with the audit result, PR/file links, and exact remaining gaps. Complete all accessible work in this run.
```

Prompt 2 (scope change sent while the work was in progress):

```text
ONLY LOOK AT THINGS THAT CONCERN ME
```

### Relevant AI response

```text
Pinned SHA: 0f5f813a0f2d4447deedaf1c511ef5c595a01a9d.
[After prompt 2] Understood. I'll narrow the scope to you only: your own
records, where you appear in the team docs and GitHub, and your four owned
files. I'll stop auditing the other members' logs and features and won't
report on them.
```

### AI-suggested content

- Pin `main` at `0f5f813` and search the repository, Issues, PRs, reviews, and commits for every reference to Soudabeh (`Soudabeh`, `Zabihi`, `soudabehzt`).
- Record the results as an 18-row requirement-to-evidence table with a status for each row. The audit is labeled as based on repository requirements, because the official brief was not available.
- Append a personal section to the submission checklist without changing the existing team lines.
- Name the log folder `AI_Log/Soudabeh_Zabihi-Torbati/` to follow the `First_Last` convention in `AI_Log/README.md`, instead of the `AI_Log/Soudabeh/` path in the brief. No existing personal folder was found.
- After prompt 2, drop the other members' AI logs and features from the audit. The findings on them gathered before prompt 2 were not written into any file.

### Validation

- `git rev-parse HEAD origin/main` after `git fetch` confirmed that local and remote `main` were both at `0f5f813`.
- `grep -rni "soudabeh|zabihi|soudabehzt"` found exactly three lines: `SPRINT_PLAN.md:44`, `MEETING_01.md:20`, and `MEETING_01.md:91`.
- `gh issue list --assignee soudabehzt --state all` returned 0 Issues. `GET /repos/madmalli05/SOEN341-Randoms/commits?author=soudabehzt` returned 0 commits. PR reviews for #26–#30 include none by her. The collaborator permission API returned `write`.
- CI run `36359400561` is cited only for commit `0f5f813`. It was not re-run and is not presented as testing this PR.
- The PDF was generated from this Markdown with a ReportLab script. Its extracted text was compared word-for-word with the Markdown; the result is recorded in this PR's description.
- Soudabeh reviews the content before the PR is opened, and another member must review it before merge.

### Decision

**Modified.** The initial all-member audit was narrowed to Soudabeh-only evidence at her request. The folder name was changed to the repository convention. Nothing was changed in other members' files or on the GitHub Project or permissions.

### Reflection

The audit made clear that joining late left no trace in the team's planning records beyond attendance. The concrete next step is to get a role and an Issue assigned, rather than producing more documents.
