# Maliheh Sharafi — Sprint 3 AI Usage Log

**Team member:** Maliheh Sharafi<br>
**Sprint:** 3<br>
**Project:** CareerConnect<br>
**Related PR:** [#101 — Sprint 3: applicant filters, status counts and review details](https://github.com/madmalli05/SOEN341-Randoms/pull/101)

## Review basis and prompt provenance

PR #101's merge description is “Sprint 3 — Maliheh: applicant filters, status counts and review details (#94).” The feature commits are:

- `711cea2` — Add applicant filters, per-status counts and cover letters for recruiters.
- `5da65b2` — Filter applicants, show status counts and cover letters in the dashboard.
- `aa715d9` — Document the applicant review contract and walkthrough.
- `01336fe` — Fix review findings: UTC application times and stale status-change updates.

The branch also contains main-branch sync merges `89a2487` and `5d948f5`; these are integration commits rather than separate feature tasks. The feature commits carry `Co-Authored-By: Claude Opus 5.5` trailers. The prompts below are **reconstructed prompts**, written to describe each completed task; they are not verbatim historical chat transcripts. The PR commit dates are November 12, 2026.

---

## Entry AI-S3-001 — Recruiter API and applicant data

**Task ID/Title:** #94 — Server-side applicant review contract<br>
**Date:** 2026-11-12 (PR commit date; original chat timestamp unavailable)<br>
**Purpose of AI Use:** Implement server-side recruiter applicant filters, per-posting status counts, and applicant review details while preserving existing ownership and status-update contracts.<br>
**AI Tool:** Claude Opus 5.5 (identified in PR commit co-author trailers; prompt below is reconstructed)<br>
**Related Issue/PR/File:** [#94](https://github.com/madmalli05/SOEN341-Randoms/issues/94); [PR #101](https://github.com/madmalli05/SOEN341-Randoms/pull/101); `server/src/repositories/applicationTracking.ts`; `server/src/routes/recruiter.ts`<br>
**Responsible Person:** Maliheh Sharafi

### Task Summary

Extended the recruiter API and application-tracking repository to filter applicants by status and inclusive Montreal-calendar submission dates, expose per-status posting counts, and include a submitted cover letter when available. Preserved recruiter ownership scoping and the shared status-update/history path. Corrected SQL timestamp serialization so submission, resume-version, and history times are returned as UTC regardless of the Node process time zone.

### Reworded Full Chat Prompt

> In CareerConnect, extend the recruiter applicant-review API for issue #94. Add optional status, `from`, and `to` filters to the recruiter’s applicant-list endpoint. Support only the five existing application statuses; treat `from` and `to` as inclusive Montreal calendar dates, reject unknown or invalid query parameters and reversed ranges with HTTP 400, and keep every query scoped to the owning recruiter. Include an applicant’s cover letter when present. Add per-status counts to each recruiter-owned posting using one grouped query, with `applicantCount` equal to the sum and zero counts for empty postings. Keep status updates on the existing shared service and do not add a migration. Ensure returned application, resume-version, and history timestamps remain UTC ISO values even when the server runs in a non-UTC time zone.

### Key Changes / Output

- `server/src/repositories/applicationTracking.ts`
  - Added `ApplicantFilters` and filter-aware `listForJob`.
  - Added combined status and Montreal-date conditions while retaining job-owner scoping.
  - Added optional `coverLetter` to applicant results.
  - Added `statusCountsForOwner`, which groups application totals by posting and status and returns zero-filled counts.
  - Formatted submission, resume-version, and history timestamps as UTC ISO strings in SQL.
- `server/src/routes/recruiter.ts`
  - Added strict filter validation, including supported statuses and `from <= to`.
  - Returned `statusCounts` and its summed `applicantCount` for owned postings, including newly created and updated postings.
  - Kept status updates delegated to the existing shared status service.
- No database migration was added.

### Validation

Compared the changed server files with the PR description and `docs/sprint-3/APPLICANT_REVIEW.md`. The PR's server tests cover ownership-scoped counts, combined filters and a Montreal date boundary, invalid filters, cover letter and exact submitted resume version, history, authorization, and UTC timestamps. Those are PR test cases, not tests run for this log update.

### Decision

Accepted as a reconstructed prompt and summary of the server/API task. The prompt is not represented as a verbatim transcript.

### Reflection

The task combines date-filter semantics, ownership constraints, and efficient counts in one server contract. Maliheh's personal reflection on the original implementation should be confirmed by her.

---

## Entry AI-S3-002 — Recruiter applicant-review dashboard

**Task ID/Title:** #94 — Recruiter dashboard filters and review details<br>
**Date:** 2026-11-12 (PR commit date; original chat timestamp unavailable)<br>
**Purpose of AI Use:** Implement the recruiter-facing status counts, applicant filters, review details, and safe asynchronous UI updates for issue #94.<br>
**AI Tool:** Claude Opus 5.5 (identified in PR commit co-author trailers; prompt below is reconstructed)<br>
**Related Issue/PR/File:** [#94](https://github.com/madmalli05/SOEN341-Randoms/issues/94); [PR #101](https://github.com/madmalli05/SOEN341-Randoms/pull/101); `client/src/features/recruiter/RecruiterDashboard.tsx`; `client/src/features/recruiter/api.ts`; `client/src/features/recruiter/recruiter.css`<br>
**Responsible Person:** Maliheh Sharafi

### Task Summary

Updated the recruiter dashboard and client API to display posting status counts, combine status and submission-date filters, and show applicant review details including cover letters and the exact submitted resume version. Added clear, loading, retryable error, and distinct empty states. Guarded asynchronous responses so an outdated filter request or late status update cannot corrupt the view of a different posting.

### Reworded Full Chat Prompt

> Update the recruiter dashboard for issue #94 using the existing recruiter API. Show non-zero applicant counts by status on each posting. In the applicant panel, add a status selector and inclusive submitted-from/submitted-to date filters, identify dates as Montreal calendar days, and provide a clear-filters action. Distinguish loading, retryable errors, no applicants, and no matches for the current filters. Preserve the link to the exact submitted resume version and display an optional cover letter. Keep applicant results synchronized when status changes, remove an applicant from a list when the new status no longer matches its active status filter, and ignore stale list or status-update responses after the recruiter changes filters or opens another posting.

### Key Changes / Output

- `client/src/features/recruiter/api.ts`
  - Added typed status counts, optional cover letter, applicant-filter types, and an empty-filter value.
  - Serialized active filters into the applicant-list query string.
- `client/src/features/recruiter/RecruiterDashboard.tsx`
  - Displayed status counts and added combined applicant filters.
  - Added loading, retryable error, no-applicant, and filtered-empty states.
  - Displayed optional cover letters and retained the submitted resume-version link.
  - Ignored stale list responses and guarded status-update replies against the current posting/filter view; updated counts after a successful status change.
- `client/src/features/recruiter/recruiter.css`
  - Styled status-count chips, filters, and cover-letter text.

### Validation

Compared the three changed client files with the PR diff and feature description. The PR's client tests cover counts, combined filters and clearing, stale filter responses, cover-letter display, removal from a status-filtered list, and a delayed status update after opening another posting. Those are PR test cases, not tests run for this log update.

### Decision

Accepted as a reconstructed prompt and summary of the dashboard task. The prompt is not represented as a verbatim transcript.

### Reflection

The dashboard change accounts for both the ordinary filter flow and asynchronous results arriving after the recruiter's view changes. Maliheh's personal reflection on the original implementation should be confirmed by her.

---

## Entry AI-S3-003 — Regression tests and applicant-review documentation

**Task ID/Title:** #94 — Applicant-review regression coverage and contract documentation<br>
**Date:** 2026-11-12 (PR commit date; original chat timestamp unavailable)<br>
**Purpose of AI Use:** Add focused regression tests and document the applicant-review contract and manual walkthrough for issue #94.<br>
**AI Tool:** Claude Opus 5.5 (identified in PR commit co-author trailers; prompt below is reconstructed)<br>
**Related Issue/PR/File:** [#94](https://github.com/madmalli05/SOEN341-Randoms/issues/94); [PR #101](https://github.com/madmalli05/SOEN341-Randoms/pull/101); `server/test/applicant-review.test.ts`; `client/src/features/recruiter/RecruiterDashboard.test.tsx`; `docs/sprint-3/APPLICANT_REVIEW.md`<br>
**Responsible Person:** Maliheh Sharafi

### Task Summary

Added server and client regression coverage for the #94 API and dashboard behavior, and documented the feature contract and manual browser walkthrough. This task covers test and documentation files only; production-code changes are covered in the first two entries.

### Reworded Full Chat Prompt

> For the recruiter applicant-review feature in issue #94, add focused server and dashboard tests using synthetic fixtures. Cover recruiter-owned posting counts; combined status and Montreal-date filters, including a date-boundary case and invalid inputs; optional cover letters and the exact resume version submitted; valid status transitions and append-only chronological history across an app restart; authorization boundaries; and UTC timestamps under a non-UTC server time zone. In the client tests, cover status counts, combined filters and clearing, filtered-empty results, stale filter responses, cover-letter display, status changes that remove an applicant from the active filter, and a delayed status update after switching postings. Add a concise feature document with the API contract, authorization notes, test coverage, and a manual browser walkthrough. Do not claim test or browser results that were not executed.

### Key Changes / Output

- `server/test/applicant-review.test.ts`
  - Added coverage for ownership-scoped counts, combined filters/date boundaries, invalid query values, cover letters, immutable submitted resume versions, allowed statuses, append-only history after restart, authorization, and UTC timestamp output.
- `client/src/features/recruiter/RecruiterDashboard.test.tsx`
  - Added coverage for status counts, filters and clearing, filtered-empty results, stale filter responses, cover letters, status-filter removal, and delayed status changes across postings.
- `docs/sprint-3/APPLICANT_REVIEW.md`
  - Documented the recruiter-visible behavior, API contract, authorization, test coverage, and manual browser walkthrough.

### Validation

- Reviewed the PR's test and documentation diffs and matched each listed case to the corresponding test or documented walkthrough.
- `docs/sprint-3/ACCEPTANCE_MATRIX.md` records #94 acceptance tests as passing at `22feefa` and the #91/#94/#93 browser walkthrough as passing at `2e24b55`. It also records a later merged-main run at `37b1cf4` with 15 server suites / 138 tests, 10 client suites / 69 tests, and a passing build.
- These are repository records from earlier runs; no tests were run for this documentation change.

### Decision

Accepted as a reconstructed prompt and summary of the PR's test/documentation task. It does not claim that the prompt is a verbatim historical transcript or that this log-writing session ran the recorded checks.

### Reflection

The test and documentation changes make the expected behavior and its evidence easier to verify without conflating a test specification with a test execution. Maliheh's personal reflection on the original implementation should be confirmed by her.
