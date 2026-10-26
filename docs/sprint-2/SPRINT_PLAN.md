# Sprint 2 Plan

## Current delivery status — October 26, 2026

This section supersedes the dated October 25/22 snapshots below. Main `0e15d322f36973eb123affd106dcb2b40d21c159` includes merged planning #76, all owner feature PRs #77/#78/#79/#80/#81/#82/#83/#84/#85 and final QA #86. No conflict remains to resolve on merged #79/#76. Continue the existing open follow-up #87, update it with current main, and retain David's review request.

David's [final acceptance](ACCEPTANCE_RESULTS.md) records 72 server/39 client tests, both builds, nine browser passes and M7 partial; [Tudor's complementary run](INTEGRATED_VERIFICATION_2026-10-25.md) covers all five statuses and restart retention. David's Chrome PDF visual check resolves the team-wide PDF-view uncertainty, while Tudor's historical in-app viewer limitation remains accurately recorded. Current main's application source is unchanged from Tudor's tested `da0257ce`; authentication, server roles, layout and real owner exports are preserved.

All seven Sprint 2 AI Markdown/PDF pairs are present. David's contribution record is also merged. Actual hours: Tudor approximately 2 total earlier hours; David approximately 3–4 total. Other hours/availability remain unconfirmed; standalone Amal/Soudabeh contribution records were not located. Only Tudor's personal records are edited here. Full owner actions, board/manual steps and submission limitations: [DELIVERY_CHECKLIST](DELIVERY_CHECKLIST.md).

Issues #39/#40/#45 remain open; #41–44 are closed. #45 remains In Progress pending #87 review, records and submission. Twelve deferred specifications #58–59/#64–67/#70–75 remain open, future-sprint/NOT RUN, without milestone; the existing milestone is preserved. Project changes are user-confirmed historically, not independently read/edited here.

Tudor confirms the due date is Monday, October 26 (today). Exact Moodle/TA cutoff time and submission procedure remain unconfirmed. Discord minutes document asynchronous coordination, not a fabricated live meeting. Dependency advisories remain documented risks.


**Planning snapshot:** October 8, 2026 · **Course-slide target:** October 26, 2026 · **Baseline:** `main` 6333ad7

Sprint 1 is complete and TA-approved (reported by Ahmad). Its merged registration/login, profile/resume prototype and passing CI are the baseline. Sprint 2 extends them; it does not reopen Sprint 1.

## Integration update - October 25, 2026

This preserves the October 8 planning baseline and proposed estimates. Verified main `da0257ce7f8140f757646dad25e04675e8b0fcdb` includes profile/resumes (#77/#84), layout (#80), PostgreSQL (#81), navigation (#79), jobs UI (#82), applications (#83), recruiter workflow (#78) and Jobs-to-Apply wiring (#85). Planning PR #76 also merged. Current integrated tests/builds and browser flow are recorded in `INTEGRATED_VERIFICATION_2026-10-25.md`; QA #86 remains open and personal-record/inline-PDF visual checks remain. No proposed capacity/points are converted into actual hours or team commitments.

## Goal and scope

Deliver a coherent candidate flow: durable profile/resume management, searchable job listings with details, and application submission/status tracking. Begin the recruiter posting/applicant workflow; the official brief permits completing it in Sprint 3.

**Must complete:** profile create/edit; upload, view/download, replace and manage resumes; list/search/filter jobs by keyword/location/category and display details; apply with owned resume, confirmation and five required statuses. **Begin:** recruiter posting CRUD and applicants for owned posting. Advanced recruiter polish may continue in Sprint 3.

**Deferred implementation:** US-07 saved jobs, US-10 dashboard, US-11 reminders, US-13 AI resume feedback, US-14 skills comparison, US-15 company profiles. Their two acceptance-test specifications are planning coverage only; do not count them as Sprint 2 features or run them as passed.

## Proposed checkpoints

| Date | Checkpoint |
|---|---|
| Oct 8 | Scope, story/task assignments and acceptance issues prepared |
| Oct 12 | Persistence/auth role foundation and API contract PR |
| Oct 18 | Feature PRs and recruiter starter slice ready for review |
| Oct 22 | Integration, acceptance execution, regression/CI and defect fixes |
| Oct 25 | Demo rehearsal, contribution/AI evidence and one-page report ready |
| Oct 26 | Course-slide Sprint 2 due date; verify Moodle/TA announcements |

Dates before Oct 26 are proposed team checkpoints, not additional confirmed course deadlines. Re-estimate after each member enters actual availability in the Project.

## Seven-member assignment

Story points and target dates below are planning proposals, not hours or member-confirmed capacity. Every member records actual hours in their own detailed contribution log. Work-package issues hold acceptance criteria, dependency order, file ownership and checklists.

| Member | Owner task | Primary scope | Proposed points |
|---|---:|---|---:|
| Ahmad Malli (@madmalli05) | #39 | US-03/04: durable profile and full resume file/version lifecycle | 8 |
| Haroune Youcef (@Haroune213) | #40 | Shared PostgreSQL/Prisma, auth role boundary, jobs API/seed | 8 |
| Amal Farhane (@Magnolias-ui) | #41 | US-06: job search/list/detail experience | 5 |
| Soudabeh Zabihi-Torbati (@soudabehzt) | #42 | US-08/09: apply and status history | 8 |
| Maliheh Sharafi (@MalihehSharafi) | #43 | US-05/12: recruiter posting/applicant starter | 5 |
| David Ungureanu (@DaveUngu) | #44 | CI, test harness, acceptance evidence and demo QA | 5 |
| Tudor Mafteuta (@tudormafteuta) | #45 | Integration/navigation, Project/minutes/delivery evidence | 5 |

Sequencing: Haroune publishes the common persistence and API contract first. Ahmad/Soudabeh/Maliheh build domain routes against it; Amal uses job API fixtures until available; Tudor provides navigation placeholders; David adds PostgreSQL CI and fixture-based test scaffolding early, then executes integrated cases. PR reviewers must be someone other than the author. If foundation slips, protect required candidate flow first and report recruiter starter reduction openly.

## Existing story and acceptance-test links

Each test issue links its user story, assigned feature task and QA tracker #44. Run only tests for delivered sprint scope; every issue starts NOT RUN. Future-sprint tests preserve backlog coverage without silently expanding implementation.

| Story | Decision/scope | Test issues |
|---|---|---|
| #1 | Sprint 1 approved baseline regression | [#46](https://github.com/madmalli05/SOEN341-Randoms/issues/46), [#47](https://github.com/madmalli05/SOEN341-Randoms/issues/47) |
| #2 | Sprint 1 approved baseline regression | [#48](https://github.com/madmalli05/SOEN341-Randoms/issues/48), [#49](https://github.com/madmalli05/SOEN341-Randoms/issues/49) |
| #3 | Sprint 2 required | [#50](https://github.com/madmalli05/SOEN341-Randoms/issues/50), [#51](https://github.com/madmalli05/SOEN341-Randoms/issues/51) |
| #4 | Sprint 2 required | [#52](https://github.com/madmalli05/SOEN341-Randoms/issues/52), [#53](https://github.com/madmalli05/SOEN341-Randoms/issues/53) |
| #5 | Sprint 2 required | [#54](https://github.com/madmalli05/SOEN341-Randoms/issues/54), [#55](https://github.com/madmalli05/SOEN341-Randoms/issues/55) |
| #6 | Sprint 2 required | [#56](https://github.com/madmalli05/SOEN341-Randoms/issues/56), [#57](https://github.com/madmalli05/SOEN341-Randoms/issues/57) |
| #7 | Future sprint; spec only | [#58](https://github.com/madmalli05/SOEN341-Randoms/issues/58), [#59](https://github.com/madmalli05/SOEN341-Randoms/issues/59) |
| #8 | Sprint 2 required | [#60](https://github.com/madmalli05/SOEN341-Randoms/issues/60), [#61](https://github.com/madmalli05/SOEN341-Randoms/issues/61) |
| #9 | Sprint 2 required | [#62](https://github.com/madmalli05/SOEN341-Randoms/issues/62), [#63](https://github.com/madmalli05/SOEN341-Randoms/issues/63) |
| #10 | Future sprint; spec only | [#64](https://github.com/madmalli05/SOEN341-Randoms/issues/64), [#65](https://github.com/madmalli05/SOEN341-Randoms/issues/65) |
| #11 | Future sprint; spec only | [#66](https://github.com/madmalli05/SOEN341-Randoms/issues/66), [#67](https://github.com/madmalli05/SOEN341-Randoms/issues/67) |
| #12 | Sprint 2 recruiter starter | [#68](https://github.com/madmalli05/SOEN341-Randoms/issues/68), [#69](https://github.com/madmalli05/SOEN341-Randoms/issues/69) |
| #13 | Future sprint; spec only | [#70](https://github.com/madmalli05/SOEN341-Randoms/issues/70), [#71](https://github.com/madmalli05/SOEN341-Randoms/issues/71) |
| #14 | Future sprint; spec only | [#72](https://github.com/madmalli05/SOEN341-Randoms/issues/72), [#73](https://github.com/madmalli05/SOEN341-Randoms/issues/73) |
| #15 | Future sprint; spec only | [#74](https://github.com/madmalli05/SOEN341-Randoms/issues/74), [#75](https://github.com/madmalli05/SOEN341-Randoms/issues/75) |

## Definition of done and reporting

- Acceptance criteria and the linked test issues have actual evidence on a recorded SHA; no check is marked passed before execution.
- Automated tests, type checks/build and required GitHub Actions pass; a teammate reviews the PR; defects are linked/retested.
- Project card/status, backlog, decisions and minutes reflect actual events. No invented attendance, decisions, capacity, dates or hours.
- Every member keeps their own contribution log with actual time and links to issues/PRs/commits/docs; every member continues their own AI log with prompts, outputs, validation, modifications and rationale, exporting PDF as required.
- Demo all implemented features. One-page Sprint 2 Summary Report includes objectives, implemented functions, innovation, challenges/resolutions, contribution summary and repo link.
- CI, app setup and assessment artifacts are available from GitHub before the lab evaluation.

## Team decisions needed during planning

Confirm actual availability/capacity, proposed estimates and dates, privacy/retention choices for uploaded resumes, ownership of the DB migration/recruiter seed, integration contracts and any Moodle deadline change. Record actual decisions in minutes/decision log. The current Project board is https://github.com/users/madmalli05/projects/1; add these issues and set statuses there (GitHub issue assignments do not synchronize Project cards automatically).
