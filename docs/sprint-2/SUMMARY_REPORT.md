# CareerConnect - Sprint 2 Summary Report

**Progress draft - 2026-10-22; not a claim of sprint completion.** Evidence baseline: main `6d85c9a`; Tudor's #45 integration is proposed separately. Refresh before submission after reviews, integration and acceptance.

## 1. Sprint Objectives

Deliver profile/resume management, searchable job listings/details, and application submission with five-status tracking. Begin recruiter posting/applicant management. Maintain assigned tasks, acceptance issues, CI, board, minutes and individual contribution/AI evidence.

## 2. Features and Functionality Implemented

Merged #77 provides durable local profile edits and PDF/DOCX file upload, view/download, immutable replacement versions and library removal. Tudor's proposed integration adds candidate navigation, server-role-gated recruiter navigation, owner-page loading and honest pending/error states. Jobs/application pages and PostgreSQL are absent from inspected main. Recruiter starter #78 is open; its broader application/job changes require owner review. The complete candidate flow is not yet demonstrated.

## 3. Team Innovation and Original Features

Immutable resume versions preserve earlier uploads when a candidate replaces a resume; linking submitted versions still depends on application integration. Original skills comparison/company-profile ideas and AI resume feedback remain future-sprint backlog specifications; no delivered AI or original-feature completion is claimed.

## 4. Challenges and Resolutions

Missing foundation/pages limit integration: modular loading keeps available pages usable and exposes pending sections. #78 overlaps shared navigation and proposed role policy; resolve through assigned review. Twelve future test specs remain incorrectly in milestone 1; labels are clarified and exact removal steps supplied. Main CI passes; this branch passes 28 server/11 client tests and both builds. Full acceptance, Project synchronization and final demo remain pending.

## 5. Team Contributions

Ahmad: merged profile/resume work (#39/#77). Maliheh: proposed recruiter starter (#43/#78). Tudor: proposed navigation, tracking audit, report and disclosure records (#45). Haroune (foundation #40), Amal (jobs #41), Soudabeh (applications #42), and David (QA #44) have assigned scopes; no Sprint 2 delivery PR for those tasks was found at snapshot. Actual member time, capacity and missing personal records require confirmation. No Sprint 2 meeting attendance or approval is invented.

## 6. Repository Reference

https://github.com/madmalli05/SOEN341-Randoms - tracker #38; assigned tasks #39-45; planning PR #76. Existing milestone due value remains October 26, 2026; confirm Moodle/TA submission instructions. This report is a dated progress draft until outstanding deliverables are verified.
