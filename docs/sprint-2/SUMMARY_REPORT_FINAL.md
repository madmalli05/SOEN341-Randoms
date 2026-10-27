# CareerConnect - Sprint 2 Summary Report

**Delivery snapshot: October 27, 2026.** Core features, QA and delivery documentation are merged. Issues #38–#45 are closed; closure of #38, #40 and #45 records Ahmad's takeover and does not claim missing external records were supplied.

## 1. Sprint Objectives
Deliver persistent profiles/resumes, searchable jobs/details, application submission and five-status tracking, and begin recruiter posting/applicant management.

## 2. Features and Functionality Implemented
PostgreSQL-backed accounts, profiles and resume metadata; PDF/DOCX upload, replacement, viewing and removal; searchable jobs/details; Apply with confirmation; immutable submitted resume versions; application status history; and recruiter-owned posting/applicant workflows.

## 3. Team Innovation and Original Features
Applications retain the exact immutable resume version submitted, even after a candidate replaces or removes the library copy. Recruiter access is restricted to the authorized posting owner.

## 4. Challenges and Resolutions
Shared database, role and application interfaces were integrated, and selected-job Apply and PostgreSQL test setup issues were resolved. QA records 18/18 API acceptance cases passing, 72 server and 39 client tests, and both builds passing. Browser results include one partial case; supplementary integration evidence covers all five statuses and restart history. Twelve future-sprint cases remain NOT RUN.

## 5. Team Contributions
Approximate rounded total: **40 hours**. Ahmad: profile/resume and integration (8); Haroune: PostgreSQL/jobs foundation (10); Amal: jobs UI and Apply (3); Soudabeh: application submission and tracking (8); Maliheh: recruiter workflow (5); David: CI and QA (4); Tudor: navigation, integration and delivery evidence (2). Individual contribution records and AI log Markdown/PDF pairs are linked from the repository. Estimates are rounded; no minute-level time tracking was expected.

## 6. Repository Reference
https://github.com/madmalli05/SOEN341-Randoms. Implementation PRs #76–#86 are merged; PR #89 added Amal's contribution record. Acceptance evidence: [ACCEPTANCE_RESULTS.md](ACCEPTANCE_RESULTS.md) and [INTEGRATED_VERIFICATION_2026-10-25.md](INTEGRATED_VERIFICATION_2026-10-25.md). Demo profile/resume, job search/details, application/status history, and recruiter posting/applicant review. Follow Moodle for upload cutoff and exact submission instructions.
