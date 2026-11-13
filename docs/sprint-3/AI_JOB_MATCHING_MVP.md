# Sprint 3 AI job-matching MVP

Issue #92. This optional, explainable job-seeker feature is a Sprint 3 starter slice, not completion of the course AI requirement.

## Behavior and API

A signed-in job seeker selects an active job, chooses an owned resume, and opts in before requesting suggestions. The API checks role, active job, explicit consent, and resume ownership before invoking the provider. Recruiters, missing consent, unowned resumes, and inactive jobs cannot invoke AI.

Endpoint: POST /api/jobs/:jobId/match-suggestions
Body: { "resumeId": "<owned resume UUID>", "consent": true }
Server-only settings: GEMINI_API_KEY; optional GEMINI_MODEL (defaults to gemini-flash-lite-latest, an alias Google keeps current; gemini-2.5-flash is no longer offered to new keys). Both are listed, empty, in .env.example. Without a key the endpoint returns 503 with a recoverable message and never contacts the provider.

Responses: 200 suggestions; 400 missing consent, resume choice or saved skills; 401 not signed in; 403 recruiter; 404 unknown/closed job or a resume the user does not own; 429 provider busy; 502 provider timeout, credential, availability or invalid-output failure; 503 provider not configured.

This MVP uses the selected resume as a consent and ownership gate. It does not read or send the uploaded file. The provider receives only the saved profile skill list plus the job title, category, and description. It receives no name, headline, location, email, account ID, company, application data, or resume bytes. If the profile has no saved skills, the request is refused before the provider is called. The provider must return JSON pairs. Server validation accepts only skills copied exactly from the profile and requirement phrases copied exactly from the job description; malformed or unsupported output is rejected.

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

Automated tests use a mocked provider. Do not use real resumes, real keys, or real provider calls in tests. They live in server/test/match-suggestions.test.ts (adapter validation and error mapping, plus real-database API tests for consent, ownership, role, inactive jobs, missing skills, no persistence and every provider error) and client/src/features/jobs/MatchSuggestions.test.tsx.

## Executed checks (November 13, 2026)

Tested code commit `5c3aa2c` on branch `feat/issue-92-ai-job-matching`, base `main` `cf87131`. macOS, Node 24.21.0, npm 11.19.0, PostgreSQL 17 (Docker Compose), AI-assisted execution (Claude Code); no human manual QA is claimed.

| Check | Result |
|---|---|
| `npm test` (server) | PASS: 10 suites / 96 tests, including 24 in `server/test/match-suggestions.test.ts` |
| `npm test` (client) | PASS: 8 suites / 42 tests, including 3 in `MatchSuggestions.test.tsx` |
| `npm run build` | PASS: server `tsc` and client `tsc` + Vite build |
| Mutation check | Disabling the resume-ownership check made the foreign-resume test fail, then the check was restored |
| Browser, case 3 | Seeded synthetic job seeker on local `npm run dev`: Generate stayed disabled with no resume chosen and with a resume but no consent; enabled only with both |
| Browser, case 5 (no key) | POST returned 503; page showed "AI suggestions are not configured yet. You can still search and apply." and Apply stayed enabled. Screenshot: `evidence/ai-matching-unconfigured.jpg` |
| Browser, cases 1, 2, 4, 6 | NOT RUN in a browser: they need a real provider key. Cases 4 and 6 are covered by the automated API tests above. |

## Sprint 4 continuation

Finish the course-required AI feature and teammate review; decide whether to extract PDF/DOCX text and send any resume content; obtain team confirmation for the proposed D-003 change; settle provider retention/deployment policy; add controlled provider integration tests; run synthetic-data browser acceptance; and update final privacy documentation. This MVP does not claim those Sprint 4 items are complete.
