# Sprint 1 User Story Planning

**Prepared by:** Ahmad Malli  
**Planning date:** 2026-09-24  
**Scope:** planning evidence only; implementation remains limited to Sprint 1 stories US-01 through US-04.

## Estimation method

The team uses Fibonacci story points (1, 2, 3, 5, 8). Points express relative uncertainty and effort, not hours. Priorities reflect the dependency order needed to reach a useful CareerConnect release.

## Final backlog

| ID | User story title | Provenance | Priority | Points | Target sprint | Main task breakdown |
|---|---|---|---|---:|---|---|
| US-01 | Register an account | Specification-derived | High | 5 | Sprint 1 | Form, validation, account API, password handling, tests |
| US-02 | Log in and log out | Specification-derived | High | 5 | Sprint 1 | Session API, login UI, protected route, logout, tests |
| US-03 | Manage a job-seeker profile | Specification-derived | High | 3 | Sprint 1 | Profile model/API, editable form, validation, tests |
| US-04 | Upload and manage resumes | Specification-derived | High | 5 | Sprint 1 | Upload rules/API, resume list, removal, tests |
| US-05 | Create and manage job postings | Specification-derived | Medium | 5 | Sprint 2 | Posting CRUD, recruiter authorization, validation, tests |
| US-06 | Search and filter jobs | AI-generated | High | 3 | Sprint 2 | Search query, filters, results UI, empty/error states |
| US-07 | Save jobs for later | AI-generated | Medium | 3 | Sprint 2 | Save/remove API, saved-jobs view, ownership tests |
| US-08 | Submit a job application | AI-generated | High | 5 | Sprint 2 | Application form/API, resume selection, duplicate checks |
| US-09 | Track application status | AI-generated | High | 3 | Sprint 3 | Status model, timeline UI, authorization, tests |
| US-10 | View an application dashboard | AI-generated | Medium | 5 | Sprint 3 | Summary queries, dashboard cards, filters, tests |
| US-11 | Receive deadline reminders | AI-generated | Medium | 3 | Sprint 3 | Reminder rules, scheduler boundary, preferences, tests |
| US-12 | Review applicants for a posting | AI-generated | High | 5 | Sprint 3 | Applicant list, recruiter access, status actions, tests |
| US-13 | Receive AI-assisted resume feedback | AI-generated | High | 8 | Sprint 4 | Consent, redaction, prompt/API boundary, safe output, evaluation |
| US-14 | Compare skills with a target role | Team-generated | Medium | 8 | Sprint 4 | Skill extraction, comparison, gap view, validation |
| US-15 | View company profiles | Team-generated | Medium | 5 | Sprint 4 | Company model, public profile, linked postings, tests |

## Sprint 1 commitment

The Sprint 1 implementation commitment is intentionally limited to account access and the profile/resume vertical slice (US-01 through US-04). Ahmad owns US-03 and US-04. This document schedules later work but does not claim that it is implemented.

## Dependencies and validation

- US-02 depends on US-01.
- US-03 and US-04 will integrate with authenticated ownership after the account branch is merged.
- US-08 depends on US-04 and US-05.
- US-09 through US-12 depend on the application/posting foundation.
- US-13 requires privacy review and evaluation criteria before an external AI API is enabled.
- A story is complete only when its acceptance criteria pass, automated tests are green, documentation is updated, and another team member reviews the pull request.

## Human review checklist

- [ ] Team confirms priorities and story-point estimates.
- [ ] GitHub Project fields match this table.
- [ ] Each story has a named owner before its target sprint begins.
- [ ] Deferred candidates remain outside the final set of 15.

