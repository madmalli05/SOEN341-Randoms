# Sprint 3 AI job-matching MVP

Issue #92. This optional, explainable job-seeker feature is a Sprint 3 starter slice, not completion of the course AI requirement.

## Behavior and API

A signed-in job seeker selects an active job, chooses an owned resume, and opts in before requesting suggestions. The API checks role, active job, explicit consent, and resume ownership before invoking the provider. Recruiters, missing consent, unowned resumes, and inactive jobs cannot invoke AI.

Endpoint: POST /api/jobs/:jobId/match-suggestions
Body: { "resumeId": "<owned resume UUID>", "consent": true }
Server-only settings: GEMINI_API_KEY; optional GEMINI_MODEL (defaults to gemini-2.5-flash).

This MVP uses the selected resume as a consent and ownership gate. It does not read or send the uploaded file. The provider receives the profile headline and skill list plus job title, company, location, category, and description. It receives no email, account ID, application data, or resume bytes. The provider must return JSON pairs. Server validation accepts only skills copied exactly from the profile and requirement phrases copied exactly from the job description; malformed or unsupported output is rejected.

Results are marked AI suggestions, returned with Cache-Control: no-store, and held only in page state. Dismissal, navigation, or refresh clears them. They are not saved to the database, written into user-authored profile content, used to rank candidates, or allowed to change application status or submit applications. Provider failures show recoverable messages; search and applications remain independent.

The app does not log prompts or results. Before production, review the selected provider's current data-processing and retention terms and document the team's retention choice.

## Manual browser acceptance

Use a synthetic job-seeker account, a synthetic profile with a skill, a test resume, and an active job whose description mentions that skill. Use a server-only test key.

1. Select the job and owned resume, opt in, and generate suggestions. Verify the skill and requirement phrase exactly match the profile and job text. Verify the privacy notice says the file was not sent.
2. Dismiss, navigate away, and return. Verify no result persisted. Regenerate to verify a fresh request.
3. With consent unchecked or no resume selected, verify the action is disabled and no request is sent.
4. Attempt a recruiter request, another user's resume ID, and an inactive job. Verify denial/not found and no provider call.
5. Remove the provider key or simulate an outage. Verify a recoverable message and that search/application remain usable.
6. Verify no suggestion changes application state or creates an application.

Automated tests use a mocked provider. Do not use real resumes, real keys, or real provider calls in tests.

## Sprint 4 continuation

Finish the course-required AI feature and teammate review; decide whether to extract PDF/DOCX text and send any resume content; obtain team confirmation for the proposed D-003 change; settle provider retention/deployment policy; add controlled provider integration tests; run synthetic-data browser acceptance; and update final privacy documentation. This MVP does not claim those Sprint 4 items are complete.
