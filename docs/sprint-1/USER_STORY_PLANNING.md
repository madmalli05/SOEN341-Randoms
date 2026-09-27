# Sprint 1 User Story Planning

**Prepared by:** Ahmad Malli (existing planning draft)
**Planning date:** 2026-09-24 (existing draft date)
**Reconciliation updated:** 2026-09-27
**Scope:** proposed four-sprint product backlog; Sprint 1 implementation remains limited to US-01 through US-04.

## Estimation method

The team uses Fibonacci story points (1, 2, 3, 5, 8). Points express relative uncertainty and effort, not hours. Priorities reflect the dependency order needed to reach a useful CareerConnect release.

## Proposed product backlog

| ID | User story title | Provenance | Priority | Points | Target sprint | Main task breakdown |
|---|---|---|---|---:|---|---|
| US-01 | Register an account | Specification-derived | High | 5 | Sprint 1 | Form, validation, account API, password handling, tests |
| US-02 | Log in and log out | Specification-derived | High | 5 | Sprint 1 | Session API, login UI, protected route, logout, tests |
| US-03 | Manage a job-seeker profile | Specification-derived | High | 3 | Sprint 1 | Profile model/API, editable form, validation, tests |
| US-04 | Upload and manage resumes | Specification-derived | High | 5 | Sprint 1 | Upload rules/API, resume list, removal, tests |
| US-05 | Create and manage job postings | Specification-derived | Medium | 5 | Sprint 2 | Posting CRUD, recruiter authorization, validation, tests |
| US-06 | Search and filter jobs | AI-generated | High | 3 | Sprint 2 | Search query, filters, results UI, empty/error states |
| US-07 | Save jobs for later | AI-generated | Medium | 3 | Sprint 2 | Save/remove API, saved-jobs view, ownership tests |
| US-08 | Submit a job application | AI-generated(AI-03), team-modified  | High | 5 | Sprint 2 | Application form/API, resume selection, duplicate/deadline checks |
| US-09 | Track application status | AI-generated | High | 3 | Sprint 3 | Status model, timeline UI, authorization, tests |
| US-10 | View an application dashboard | AI-generated | Medium | 5 | Sprint 3 | Summary queries, dashboard cards, filters, tests |
| US-11 | Receive deadline reminders | AI-generated(AI-06), team-modified  | Medium | 3 | Sprint 3 | Reminder generation/display, scheduler boundary, preferences |
| US-12 | Review applicants for a posting | AI-generated | High | 5 | Sprint 3 | Applicant list, recruiter access, status actions, tests |
| US-13 | Receive AI-assisted resume feedback | AI-generated(AI-09) , team-modified | High | 8 | Sprint 4 | Consent, redaction, prompt/API boundary, safe output, evaluation |
| US-14 | Compare a resume with a target role | Team-generated (TEAM-01) | Medium | 8 | Sprint 4 | Skill extraction, comparison, gap view, validation |
| US-15 | View company profiles | Team-generated (TEAM-04) | Medium | 5 | Sprint 4 | Company model, public profile, linked postings, tests |

Canonical issue mapping: #13 is AI resume feedback; #14 is TEAM-01 resume-to-role skill-gap analysis; #15 is TEAM-04 company profiles. The story text and original source IDs are in the [catalog](USER_STORY_CATALOG.md).



## Sprint 1 commitment

Sprint 1 work remains the account-access and profile/resume vertical slice: US-01 through US-04. This is separate from the 15-story product backlog. Stories US-05 through US-15 are later-sprint candidates in this planning draft; they are not additional Sprint 1 implementation commitments. The team has not recorded approval of the exact two-feature demonstration scope in the reviewed meeting minutes.

## Dependencies and validation

- US-02 depends on US-01.
- US-03 and US-04 integrate with authenticated ownership after the account branch is merged.
- US-08 depends on US-04 and US-05.
- US-09 through US-12 depend on the application/posting foundation.
- US-13 requires privacy review and evaluation criteria before an external AI API is enabled.
- A story is complete only when its acceptance criteria pass, automated tests are green, documentation is updated, and another team member reviews the pull request.

## Unresolved decisions

- Team approval of the selected 15-story baseline, priorities, story points, ownership, and target sprints is not documented as complete.
- D-003 records AI Resume Feedback as the preferred generative-AI feature, but full-team confirmation is pending.
- D-004 lists TEAM-01, TEAM-02, and TEAM-05 as options for the additional original feature; it does not list TEAM-04. D-004 is provisional. TEAM-01 appears in the proposed backlog and is independently documented as team-generated; whether TEAM-04 is also an approved selected story needs team confirmation.
- The issue bodies and Project fields for #1-#15 need direct review when authenticated access is available.
- The official Sprint 1 brief itself was not present in the repository checkout; local statements attributed to it remain repository-recorded claims, not independently verified against the brief.

## Human review checklist

- [ ] Team confirms priorities and story-point estimates.
- [ ] Team resolves D-003/D-004 and approves the proposed 15-story baseline.
- [ ] GitHub issue bodies and Project fields match the approved plan without changing assignees or status.
- [ ] Each story has a named owner before its target sprint begins.
- [ ] Deferred candidates remain outside the selected 15.

