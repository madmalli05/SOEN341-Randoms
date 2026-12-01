# AI job matching (Sprint 3 MVP, extended in Sprint 4)

Issue #92 (Sprint 3 starter slice) and #108 (Sprint 4: the selected resume is read, with a preview and consent). This document describes the **current Sprint 4 behaviour**. The Sprint 3 check record is kept at the bottom as history.

## Purpose

A signed-in job seeker can ask for optional, explainable suggestions on how their saved skills and one of their resumes line up with an active job. The result is a list of skills matched to requirements quoted from the job, each backed by a quote from the resume, plus requirements the job lists that nothing saved covers. It is not a score, ranking or hiring decision, and nothing it returns changes any record.

## Inputs: exactly what is sent

The provider receives one payload, and the user sees the same payload before consenting:

- the job title, category and description of an active posting;
- the user's saved profile skills (a profile with no saved skills is refused before any provider call);
- the text of one owned resume version (PDF or DOCX), with these removed first: email addresses, phone numbers, links, postal codes, street addresses, and the account and profile names. The text is capped at 12,000 characters (the preview says when it was cut off).

Not sent: the resume file or its bytes, the account email, account ID, headline, location, company, and any application data.

## API

`GET /api/jobs/:jobId/match-suggestions/preview?resumeId=<uuid>&versionId=<uuid>` returns the payload, a SHA-256 `digest` of it, counts of what was removed, whether the text was truncated, and the provider name. Nothing reaches the provider.

`POST /api/jobs/:jobId/match-suggestions` with `{ "resumeId", "versionId", "consent": true, "digest" }`. The server rebuilds the payload from the stored resume version and saved skills. If its digest differs from the one sent, nothing is sent to the provider and the response is 409. The limit is 5 provider requests per user per hour, counted only after the digest check.

Result (200, `Cache-Control: no-store`): `matches` (up to 8 of `{ skill, requirement, evidence }`), `gaps` (up to 8 of `{ requirement }`), `limitations` (three fixed statements written by the server, not the model), and a notice that the uploaded file itself was not sent.

## Prompt and model configuration

- Provider: Google Gemini over REST, called only from the server. `GEMINI_API_KEY` is read from the server environment and never reaches the browser or logs. `GEMINI_MODEL` is optional and defaults to `gemini-flash-lite-latest`, an alias Google keeps current (pinned models such as `gemini-2.5-flash` are retired for new keys). Both settings are listed, empty, in `.env.example`.
- Request: JSON output, temperature 0, 12 second timeout.
- The prompt is a fixed list of rules (`PROMPT_RULES` in `server/src/ai/matchSuggestions.ts`) followed by the payload exactly as previewed. The rules: use only the supplied skills, resume text and job posting; return JSON only; copy skills, requirements and evidence exactly; define a match and a gap; **pair a skill with a requirement only if the requirement names that skill or an obvious synonym, otherwise leave it as a gap**; do not infer experience, facts, scores, rankings, prose or identifiers.

## Validation rules

The server rejects the whole reply (502, nothing shown) unless all of these hold:

1. It matches the strict schema: only `matches` and `gaps`, at most 8 of each, no extra fields.
2. Every `skill` is exactly one of the saved skills.
3. Every `requirement` is a phrase found in the job description, exactly.
4. Every `evidence` is a phrase found in the resume text, ignoring case and extra spaces.

After that, one rule edits the reply instead of rejecting it: any gap whose requirement contains a saved skill, or sits inside one, is removed. The comparison is by whole words and ignores case, so "Build accessible web features" is dropped when "Accessible web features" is saved, while a saved skill "Go" does not remove "Good communication".

## Privacy and data flow

Browser, then the server preview, then the user reads the exact text and consents with its digest, then the server rebuilds the payload and checks the digest, then Google Gemini, then validation, then the browser. Results are held only in page state: not saved, not logged, not used to rank candidates, and unable to change an application or profile. The server logs only the provider's HTTP status and error code, never the prompt, the reply or the key. The preview panel warns that names other than the user's may remain. Before production, review the provider's data-processing and retention terms and record the team's retention choice.

## Limitations (observed and known)

1. **Weak pairing.** In a browser run on 26 November 2026 the model paired the saved skill "TypeScript" with "Build accessible web features". The pairing rule in the prompt asks for better, but unit tests cannot test model behaviour.
2. **Covered requirement listed as a gap.** The same run listed "Build accessible web features" as a gap although "Accessible web features" was saved. The gap check above removes this case. It is a wording check, not a judgement of meaning, so a synonym such as "JS" for "JavaScript" is not recognised.
3. **Names in the resume are not removed.** Only the account and profile names are. A name written at the top of the resume (for example "Jordan Example" in the synthetic fixture) is sent. The preview shows it and warns about it; the user decides.
4. Relevance depends on the model. There is no score by design.
5. The free-tier provider can be busy or unavailable.
6. The rate limit is kept in memory, so it resets when the server restarts and is not shared across servers.
7. Scanned or image-only resumes cannot be read.

## Error handling

| Status | Cause | What the user sees |
|---|---|---|
| 400 | Missing consent, resume, version or digest; no saved skills | A message asking them to preview and consent, or to add a skill |
| 401 / 403 | Not signed in / recruiter account | Sign-in prompt or access denied |
| 404 | Unknown or closed job, or a resume version they do not own | "not found" message |
| 409 | The resume or saved skills changed since the preview | Asked to review the new preview and confirm again |
| 422 | Unreadable, unsupported or too-short resume | A message about what to fix |
| 429 | Per-user limit reached, or the provider is busy | "Try again later" |
| 502 | Provider timeout, credentials, availability, or invalid output | A recoverable message; search and applying still work |
| 503 | No provider key configured | "AI suggestions are not configured yet. You can still search and apply." |

## Tests

All tests use a mocked provider and synthetic data. `server/test/match-suggestions.test.ts` (31 tests): adapter validation, the gap check, the pairing rule being sent, error mapping, and the API (preview, digest, 409, consent, ownership, role, inactive jobs, missing skills, rate limit, every provider error). `client/src/features/jobs/MatchSuggestions.test.tsx` (5 tests): preview before consent, the digest sent, the names notice, error handling, no resume, and late replies ignored.

## Browser acceptance

Use a synthetic job seeker with saved skills, a readable test resume (`server/test/fixtures/synthetic-resume.pdf`), and an active job. The seeded `synthetic-resume.pdf` is not always readable, so replace it with the fixture first.

1. Choose the resume and read the "Text that will be sent" panel. Confirm the removed-items summary and the names warning, and that the consent box was disabled until the preview loaded.
2. Tick consent and generate. Confirm each match shows a resume quote, gaps and three limitations are listed, and the notice says the file was not sent.
3. Change a saved skill in another tab, then generate again. Confirm the "changed since your preview" error, then reload the preview by choosing the resume again.
4. Remove the provider key and generate. Confirm the "not configured" message and that applying still works.
5. Confirm a recruiter, another user's resume and a closed job are refused.

Executed on 26 November 2026 (commit `06616ae`, live key, model `gemini-flash-lite-latest`, seeded synthetic job seeker): steps 1 to 3 were run and behaved as described, and the two relevance defects and the names limitation above were observed. Steps 4 and 5 were **NOT RUN** in a browser; they are covered by the automated tests. The names warning added in this change was not part of that browser run.

## Sprint 3 record (kept for history)

The Sprint 3 version did not read the resume. The selected resume was only a consent and ownership gate, the body was `{ resumeId, consent }`, and the provider received only the saved skills and the job text. Executed checks on November 13, 2026, tested code commit `5c3aa2c`: server 10 suites and 96 tests (24 matching), client 8 suites and 42 tests (3 matching), build passed, a mutation check on resume ownership passed, and in a browser the disabled Generate button and the "not configured" message were confirmed (`evidence/ai-matching-unconfigured.jpg`). The cases that needed a real provider key were not run then.
