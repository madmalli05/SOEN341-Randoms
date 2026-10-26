# Sprint 2 Acceptance-Test Issue Matrix

October 25 execution supplement: `INTEGRATED_VERIFICATION_2026-10-25.md` records fresh main tests/builds, an independent run of David's 18 active API cases and browser verification of the previously blocked M5-M7 flow after #85 merged. The initial NOT RUN statements below describe specification creation, not current execution evidence. Individual active issues remain open pending their full review/run-record requirements. The twelve future specifications remain NOT RUN and without a milestone.

Every test below is a GitHub issue, labelled `acceptance-test`, links its story and feature task, and requires a run record (SHA, environment, expected/actual, evidence and defect/retest links). **All were created as NOT RUN.** Live issues and linked execution records now hold subsequent results; this planning matrix does not override them or claim that tests passed.

## Sprint 1 baseline and Sprint 2 required scope

| Story | Test issues | Owner task | Run in Sprint 2? |
|---|---|---:|---|
| US-01 register | #46, #47 | #44 / #44 | Regression |
| US-02 login/logout | #48, #49 | #44 / #44 | Regression |
| US-03 profile | #50, #51 | #39 / #39 | Yes |
| US-04 resumes | #52, #53 | #39 / #39 | Yes |
| US-05 recruiter postings | #54, #55 | #43 / #43 | Starter-slice cases |
| US-06 job search/details | #56, #57 | #41 / #41 | Yes |
| US-08 apply | #60, #61 | #42 / #42 | Yes |
| US-09 application status | #62, #63 | #42 / #42 | Yes, required Sprint 2 scope |
| US-12 recruiter applicant list | #68, #69 | #43 / #43 | Starter-slice cases |

## Existing backlog stories outside Sprint 2 implementation

These satisfy the planning/test-spec issue requirement without adding unplanned code. Leave them NOT RUN and carry execution to their actual target sprint.

| Story | Test issues | Status |
|---|---|---|
| US-07 saved jobs | #58, #59 | Future sprint |
| US-10 application dashboard | #64, #65 | Future sprint |
| US-11 deadline reminders | #66, #67 | Future sprint |
| US-13 AI resume feedback | #70, #71 | Future sprint; consent/privacy required |
| US-14 skills comparison | #72, #73 | Future sprint |
| US-15 company profiles | #74, #75 | Future sprint |

When a feature merges, David records actual test evidence and the linked story/task/Project status is updated. Never close a future spec as passed.
