# CareerConnect - Sprint 2 Summary Report

**Delivery snapshot: October 25, 2026.** Verified application: main `da0257ce`. Core features are integrated; final QA review and record gaps are stated below.

## 1. Sprint Objectives

Deliver persistent profiles/resumes, searchable job listings/details, and job application submission with Applied, Under Review, Interview, Offered and Rejected tracking. Begin recruiter posting/applicant management. Maintain traceable planning, acceptance specifications, CI, minutes and individual AI/contribution evidence.

## 2. Features and Functionality Implemented

Merged work provides PostgreSQL-backed accounts/sessions/profile/resume metadata, private resume files, immutable replacement versions, jobs filtering/details, application confirmation/history, and recruiter-owned posting/applicant/status controls. Shared navigation connects the real pages; Jobs-to-Apply preselects the selected job. Browser verification covered submission through recruiter decisions and candidate history, posting create/edit/close, resume replacement/removal and API restart recovery. Original submitted PDF bytes remained available to the authorized recruiter.

## 3. Team Innovation and Original Features

Resume-version retention protects an application's original submission when the candidate later replaces or removes a library resume. This is a delivered workflow design; no claim of novel invention is made. Planned AI resume feedback, skills comparison, company profiles, reminders and saved jobs remain future-sprint scope; they are not presented as delivered innovation.

## 4. Challenges and Resolutions

Shared database/role interfaces and the disconnected Apply entry point were resolved through merged foundation/recruiter/application work and PR #85. Fresh main checks passed 54 server and 39 client tests plus both builds; an independent review run of 18 QA API cases also passed. Previously blocked application/recruiter browser checks now pass. Inline PDF visual viewing remains to be confirmed in a browser with a PDF viewer. QA PR #86 is still open and its report needs the current-main results; dependency audit advisories and incomplete personal records are recorded, not silently resolved.

## 5. Team Contributions

Ahmad: profile/resume storage and restart verification (#77/#84); Haroune: database/roles/jobs API (#81); Amal: jobs UI and Apply handoff (#82/#85); Soudabeh: application submission/status (#83); Maliheh: recruiter workflow/integration (#78); David: proposed integrated acceptance/setup/QA evidence (#86, open); Tudor: merged navigation (#79), tracking/Discord minutes, independent integration verification and this report. Tudor reported approximately two hours for the earlier work; no new human hours are inferred. Six members' Sprint 2 AI Markdown/PDF files are in main; David's promised records and some standalone contribution/time records remain outstanding.

## 6. Repository Reference

https://github.com/madmalli05/SOEN341-Randoms - tracker #38, assigned tasks #39-45. Evidence: `docs/sprint-2/INTEGRATED_VERIFICATION_2026-10-25.md`; source-based Discord minutes are in `docs/meetings/`. Twelve future test specifications remain open/NOT RUN with no milestone. The existing October 26 milestone is unchanged; confirm exact Moodle/TA submission time. This summary reports verified delivery and explicit remaining work, not blanket sprint approval.
