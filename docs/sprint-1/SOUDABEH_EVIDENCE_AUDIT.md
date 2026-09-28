# Soudabeh Zabihi-Torbati: Sprint 1 Personal Evidence Audit

**Auditor:** Soudabeh Zabihi-Torbati (GitHub `soudabehzt`), with AI assistance logged in [AI log](../../AI_Log/Soudabeh_Zabihi-Torbati/Sprint_1_AI_Log.md)  
**Audit date:** 2026-09-27 (EDT)  
**Audited snapshot:** `main` at `0f5f813a0f2d4447deedaf1c511ef5c595a01a9d` ("Docs/issue 18 user story backlog (#30)", 2026-09-27 19:38 EDT)  
**Scope:** Evidence about Soudabeh only: roster, role, capacity, assignments, access, commits, reviews, meeting records, AI log, and contribution record. Other members' logs, features, and team-wide deliverables are outside this audit by Soudabeh's request.

## Basis

The official Sprint 1 brief is not in the repository, and this audit did not have access to it. The audit therefore checks against the **repository's own requirements**: [README](../../README.md), [AI_Log/README.md](../../AI_Log/README.md), [CONTRIBUTING.md](../../CONTRIBUTING.md), [Team Process](../process/TEAM_PROCESS.md), [Sprint Plan](SPRINT_PLAN.md), [Work Plan](WORK_PLAN.md), and the [submission checklist](SUBMISSION_CHECKLIST.md). **It makes no claim of compliance with the official brief.**

Status values:

- **Verified:** evidence exists at the audited SHA or was observed directly on GitHub during this audit.
- **Present but incomplete:** evidence exists but lacks required content.
- **Missing:** no evidence exists at the audited SHA.
- **Inaccessible:** evidence could not be inspected.
- **Pending (this PR):** created on the audit branch; it does not count for `main` until another member reviews and merges it.

## Requirement-to-evidence table

| ID | Requirement (repository source) | Evidence at `0f5f813` | Responsible | Status |
|---|---|---|---|---|
| S-01 | Listed on the team roster (Sprint Plan) | [SPRINT_PLAN.md:44](SPRINT_PLAN.md) lists "Soudabeh Zabihi-Torbati" | Tudor Mafteuta (Sprint Plan owner) | Verified |
| S-02 | README records the members and GitHub usernames (README deliverables; Issue #16 TASK-01) | [README.md](../../README.md) has no team table; the item "All team members and GitHub usernames confirmed" is unchecked | Issue #16 (owner "TBD by team") | Missing |
| S-03 | Sprint 1 role or responsibility assigned | Sprint Plan: planned work is `TBD`. [MEETING_01.md:91](../meetings/MEETING_01.md) has the action "Determine responsibilities for Soudabeh Zabihi-Torbati", with owner Team and deadline TBD. The [TEAM_PROCESS.md](../process/TEAM_PROCESS.md) roles table does not list her. | Team (per Meeting 01) | Missing |
| S-04 | Capacity recorded (available hours and constraints) | [SPRINT_PLAN.md:44](SPRINT_PLAN.md): hours `TBD`, constraints `TBD` | Soudabeh to provide; Tudor to record | Missing |
| S-05 | Assigned to at least one Issue with a target date (Work Plan, CONTRIBUTING) | `gh issue list --assignee soudabehzt --state all` returns 0. [WORK_PLAN.md](WORK_PLAN.md) names her on no Issue. | Team / Tudor Mafteuta (#19) | Missing |
| S-06 | Access to the private repository (#16) | GitHub API during this audit: `viewerPermission` = `WRITE` for `soudabehzt` on `madmalli05/SOEN341-Randoms`. No repository document records it. | Repo owner `madmalli05` | Verified (observed on GitHub, not in repo docs) |
| S-07 | Meeting attendance recorded | [MEETING_01.md:20](../meetings/MEETING_01.md) marks her present (asynchronous Discord meeting, Sept 22–24) with "joined after the initial role distribution". This is Tudor's record as recorder. No later meeting file exists. | Tudor Mafteuta (#22) | Verified (as recorded) |
| S-08 | Commits on `main` attributable to her | `GET /repos/.../commits?author=soudabehzt` returns 0. `git log` on `main` has no author matching her. | Soudabeh | Missing on `main`; this PR adds the first |
| S-09 | Pull-request reviews by her (Team Process: at least one teammate review per PR) | PRs #26–#30 have no reviews by `soudabehzt`. The only recorded review is by MalihehSharafi on #27. | Soudabeh | Missing (none so far) |
| S-10 | Personal AI log folder `AI_Log/First_Last/` ([AI_Log/README.md](../../AI_Log/README.md)) | No Soudabeh folder on `main`. Created in this PR: [AI_Log/Soudabeh_Zabihi-Torbati/](../../AI_Log/Soudabeh_Zabihi-Torbati/) | Soudabeh | Missing on `main`; pending (this PR) |
| S-11 | AI log includes all required fields and full prompts or chat link | New log has all required fields and verbatim prompts. No stable chat link is available (see the log). | Soudabeh | Pending (this PR) |
| S-12 | Sprint 1 AI log exported to a matching PDF (#21) | New PDF generated from the Markdown; text match checked (see the log's validation) | Soudabeh | Pending (this PR) |
| S-13 | Individual contribution record | No entry for her in [CONTRIBUTION_LOG.md](../contributions/CONTRIBUTION_LOG.md) and no personal file on `main`. Created in this PR: [Soudabeh_Sprint1.md](../contributions/Soudabeh_Sprint1.md). The central log belongs to #22 (Tudor) and is not edited here. | Soudabeh (personal); Tudor Mafteuta (central log) | Missing on `main`; pending (this PR) |
| S-14 | Demonstrated Sprint 1 feature | She has no feature assignment (see S-03), so there is nothing of hers to demonstrate at this SHA | Team | Missing (no assignment) |
| S-15 | Personal items on the submission checklist | Added in this PR as a separate section of [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md). Existing team lines are unchanged. | Soudabeh | Pending (this PR) |
| S-16 | Official Sprint 1 brief (source for her deliverables) | Not in the repository; not accessed | Soudabeh (obtain from Moodle) | Inaccessible |
| S-17 | `CareerConnect_Sprint1_Submission.txt` names her correctly | File not present at `0f5f813`. A previously shared sample referred to another team and must not be reused. | Whoever prepares #24 | Missing |
| S-18 | Moodle upload slot and deadline | No Moodle evidence examined. Rubric lines such as "Meeting Minutes 1.0", "Organization and Presentation 1.0", and "Project Demo 1.0" are grading criteria, not proof of separate upload slots. | Soudabeh (check Moodle) | Inaccessible |

## CI evidence relevant to her

CI does not cover any code of hers at this SHA. For reference only: GitHub Actions run `36359400561` passed on the `main` push of `0f5f813`. This audit did not re-run those tests. The CI result for this PR will apply only to the PR's own head commit.

## Result

At `0f5f813`, Soudabeh appears on the roster and in the Meeting 01 attendance, and she has write access to the repository. On `main` she has **no assigned role, capacity, Issue, commit, review, AI log, PDF, or contribution record**. This PR adds the AI log, PDF, contribution record, audit, and her checklist items. They remain **pending for `main`** until another member reviews and merges the PR.

## Remaining gaps for Soudabeh

| Gap | Owner | Needed action |
|---|---|---|
| No Sprint 1 role or Issue assignment | Team (Meeting 01 action), recorded by Tudor Mafteuta (#19) | Agree on her responsibility, assign the Issue on GitHub, and update the Sprint Plan, Work Plan, and Team Process roles |
| Capacity is `TBD` | Soudabeh provides; Tudor records | Add available hours and constraints to the Sprint Plan |
| Not in README roster or username list | #16 owner (TBD) | Add her name and `soudabehzt` when the roster is written |
| No central contribution-log entry | Tudor Mafteuta (#22) | Link this PR in `CONTRIBUTION_LOG.md` after merge |
| This PR is unmerged | Another team member | Review and merge; the author does not self-approve |
| No stable chat link in the AI log | Soudabeh | Optionally attach an exported transcript, then regenerate the PDF |
| Official brief, submission `.txt`, and Moodle slot not verified | Soudabeh | Check Moodle directly; confirm the submission file uses this team's names and repository |
