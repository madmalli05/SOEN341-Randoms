## Current status update — October 27, 2026

Issues #38–#45 are closed. Core Sprint 2 implementation and the 18 in-scope API acceptance cases are documented as complete. PR #89 added Amal's individual contribution record. Individual contribution records now include rounded approximate effort totals of about 40 hours combined; the course did not require minute-by-minute tracking.

The October 26 checklist below is a historical snapshot. Its earlier statements that tasks #38/#39/#40/#45 remain open, contribution records are missing, or effort totals are unavailable are superseded by the current issue states and linked individual records. Issue closure does not claim every PR received a formal review or that Moodle submission occurred. Follow Moodle for the exact upload cutoff and instructions.

# Sprint 2 delivery checklist — October 26, 2026

Live baseline: main `0e15d322f36973eb123affd106dcb2b40d21c159`. PRs #76/#77/#78/#79/#80/#81/#82/#83/#84/#85/#86 are merged. PR #87 is the remaining Tudor delivery follow-up; no self-merge or blanket approval is claimed.

## Owner-by-owner evidence and remaining work

| Owner / task | Delivered and verified | Personal records / human hours | Remaining owner action |
|---|---|---|---|
| Ahmad @madmalli05 — #39 (open) | Profile/resume #77/#80/#84 merged; planning #76 merged. David records successful PDF viewing/download/replace/remove; integrated retention and restart evidence available. | Sprint 2 AI Markdown/PDF and standalone contribution file present. Human hours and personal reflection still unconfirmed in supplied evidence. | Confirm actual hours/reflection/availability; reconcile stale task checklist with final acceptance and close only through agreed review. Planning conflict is resolved by merge; no further conflict work is needed. |
| Haroune @Haroune213 — #40 (open) | PostgreSQL/auth/server roles/jobs foundation #81 merged; current API acceptance covers authorization and isolated database use. | AI Markdown/PDF and contribution file present; human hours unreported. | Confirm hours/availability and final definition-of-done/record review; reconcile stale Todo language. |
| Amal @Magnolias-ui — #41 (closed) | Jobs #82 and selected-job Apply handoff #85 merged; filters/details/Apply browser verified. | AI Markdown/PDF present. No standalone Sprint 2 contribution file located; actual hours unconfirmed. | Supply own contribution/time record and availability; confirm log/PDF reflect final #85 work. Do not infer missing hours from commits. |
| Soudabeh @soudabehzt — #42 (closed) | Applications #83 merged; confirmation, duplicate protection, five statuses/history and retained resume versions verified. | AI Markdown/PDF present. No standalone Sprint 2 contribution file located; actual hours unconfirmed. | Supply own contribution/time record and availability; personally audit log/PDF completeness and reflection. |
| Maliheh @MalihehSharafi — #43 (closed) | Recruiter #78 merged; server owner authorization, applicants/statuses and posting lifecycle verified. | AI Markdown/PDF and contribution file present; human hours unreported. | Confirm actual hours/availability and update personal handoff's historical open-PR language if desired. |
| David @DaveUngu — #44 (closed) | QA #86 merged. Final acceptance records 72 server + 39 client tests/builds, 9/10 browser scenarios passed with M7 partial; Tudor's complementary run covers Offered/Rejected and restart. | AI Markdown/PDF and contribution file present. David reports approximately 3–4 total hours on October 25. | Review updated #87. His final acceptance record is available; no additional unrun browser check is claimed. Confirm availability if required. |
| Tudor @tudormafteuta — #45 (open) | Navigation #79 merged; independent complete integration flow, records, source-based asynchronous Discord minutes and one-page report delivered in #87. QA #86 received Tudor's COMMENT review, not approval. | AI Markdown/PDF and contribution file updated. Approximately 2 hours total supplied for earlier work/understanding; no later hours supplied. | Obtain David's #87 review and assigned merge; confirm Project state and submit under actual Moodle/TA rules. Keep #45 In Progress while review/records/submission remain incomplete. |

Presence of another member's files is not certification of their content. Logs were audited read-only; only Tudor's personal files are edited here. No synthetic meeting attendance, human time or approvals are added.

## Acceptance and application compatibility

Current main adds QA tests/docs to the already browser-tested application baseline `da0257ce`; the client/server application implementation is unchanged. Database-backed authentication, server-returned `user.role`, Ahmad's resume layout fix and owners' real feature exports are preserved. Jobs-to-Applications passes selected `jobId`; recruiter navigation is role-gated and API ownership/role checks remain mandatory.

David's final acceptance: [ACCEPTANCE_RESULTS](ACCEPTANCE_RESULTS.md). Tudor's complementary execution: [INTEGRATED_VERIFICATION_2026-10-25](INTEGRATED_VERIFICATION_2026-10-25.md). David's M2 PDF visual check is attributed to his Chrome run; Tudor's in-app PDF viewer limitation is retained as historical evidence, not a remaining team-wide blocker. Dependency advisories remain recorded risks, not silently fixed.

## Project and milestone

All assigned tasks #39–45 have the existing Sprint 2 milestone. Deferred #58–59/#64–67/#70–75 remain open, labeled future-sprint and NOT RUN, without milestone; none was executed or closed by this work. The existing milestone is preserved.

Project API edits/readback are unavailable through this connector. Tudor confirmed earlier board edits; current state is not independently claimed. Exact manual check:
1. Open https://github.com/users/madmalli05/projects/1.
2. Use Add item to search `SOEN341-Randoms#39` through `#45`; add only missing cards.
3. Confirm assignees against the table. Keep #39/#40/#45 In Progress pending their outstanding criteria. For closed #41–44, inspect their acceptance/record requirements before marking Done; record gaps above still need owners.
4. For each deferred issue, right sidebar Milestone should show No milestone; preserve open state and both deferred labels. For in-scope assigned tasks, select Sprint 2 — Core Features & Deliverables if missing. Do not create another milestone.

## Submission and honest minutes

Tudor confirms Monday, October 26, 2026 is the deadline. Exact cutoff/timezone, upload location, required format/naming and who submits remain unconfirmed because no Moodle/TA instruction page was supplied. Check those directly before upload. This is the remaining submission verification; no claim of Moodle submission is made.

Use the one-page [SUMMARY_REPORT.pdf](SUMMARY_REPORT.pdf), repository link and required genuine logs/records per the actual course instructions. Discord minutes preserve asynchronous coordination only: [SPRINT_2_DISCORD_MINUTES](../meetings/SPRINT_2_DISCORD_MINUTES.md). No live meeting is invented.

## Fresh Tudor verification

Current-main rerun on October 26: 72 server tests (9 suites), 39 client tests (7 suites), both builds passed. Exact output: evidence/oct26-main-tests.txt and evidence/oct26-main-build.txt. Initial sandbox loopback denial occurred before tests; permitted isolated-database rerun passed. Milestone audit found only the scoped Sprint 2 stories, assigned tasks and active acceptance cases; all twelve deferred cases have no milestone. No browser rerun is claimed.
