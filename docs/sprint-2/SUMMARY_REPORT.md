# CareerConnect - Sprint 2 Summary Report

**Delivery snapshot: October 26, 2026.** Current main `0e15d322`; integrated features delivered. Final delivery follow-up #87 awaits peer review.

## 1. Sprint Objectives

Deliver persistent profiles/resumes, searchable jobs/details, and application submission with Applied, Under Review, Interview, Offered and Rejected tracking. Begin recruiter posting/applicant management. Maintain traceable planning, acceptance, CI, coordination and individual contribution/AI evidence.

## 2. Features and Functionality Implemented

PostgreSQL-backed accounts/sessions and server roles support real Profile, Jobs, Applications and Recruiter pages through shared navigation. Jobs-to-Apply preselects the job; candidates select a resume, confirm submission and track history. Recruiters manage owned postings/applicants and statuses; server authorization enforces isolation. PDF upload/view/download, replacement/removal and restart persistence have execution evidence. Ahmad's resume layout fix is preserved.

## 3. Team Innovation and Original Features

Immutable resume versions retain the original application attachment after candidates replace or remove their library copy. This is a delivered workflow design, without a claim of novel invention. AI resume feedback, skills comparison, company profiles, reminders and saved jobs remain future-sprint scope.

## 4. Challenges and Resolutions

Shared database/role interfaces and disconnected Apply navigation were reconciled in merged owner/foundation PRs and #85. Planning #76 and QA #86 are merged. David's final acceptance records 72 server and 39 client tests plus successful builds; his browser matrix has nine passes and a partial M7. Tudor's complementary integrated run covers all five statuses and restart recovery, including original submitted PDF bytes. David records successful PDF visual viewing in Chrome. Dependency advisories remain documented risks; no broad security upgrade is claimed.

## 5. Team Contributions

Ahmad: profile/resumes/layout and planning (#77/#80/#84/#76). Haroune: database/auth/roles/jobs API (#81). Amal: jobs UI and Apply handoff (#82/#85). Soudabeh: applications/status/history (#83). Maliheh: recruiter workflow (#78). David: integrated QA, setup and final acceptance (#86). Tudor: navigation (#79), independent integration verification, tracking, asynchronous Discord minutes and delivery/report records (#87). All seven Sprint 2 AI Markdown/PDF pairs are present. Tudor reports approximately 2 total earlier hours; David reports 3–4. Other hours/availability remain unconfirmed; Amal/Soudabeh standalone contribution records were not located.

## 6. Repository Reference

https://github.com/madmalli05/SOEN341-Randoms — tracker #38; tasks #39–45. Evidence: ACCEPTANCE_RESULTS.md and INTEGRATED_VERIFICATION_2026-10-25.md under docs/sprint-2. DELIVERY_CHECKLIST.md lists owner actions. Twelve deferred specifications remain open/NOT RUN without milestone. Tudor confirms the deadline is Monday, October 26; exact Moodle/TA cutoff and submission procedure remain unverified. #45 stays In Progress pending review and remaining records/submission.
