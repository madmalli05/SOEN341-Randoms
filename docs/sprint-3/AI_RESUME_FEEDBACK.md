# AI-assisted resume feedback (US-13)

User story #13, which implements D-003 ("Use AI-assisted resume feedback as the required generative-AI feature", confirmed 2026-09-27). It was planned for Sprint 4 and started early, at the end of Sprint 3. It also covers acceptance specifications AT-US13-1 (#70) and AT-US13-2 (#71).

## What the job seeker sees

The feature is on **Profile & resumes**, in a third card under the resume library: **03 AI resume feedback** (optional).

1. Choose a resume. Optionally, type a target role such as "Junior web developer".
2. Click **Show what will be sent**. The page shows:
   - the exact text that would go to the AI;
   - a summary of what was removed, for example "Removed before sending: 1 name, 1 email and 1 phone number."
3. Tick the consent box: *Send this text to Google Gemini for AI feedback…*. **Get AI feedback** stays disabled until the box is ticked.
4. The result appears with an **AI-generated** label and a reminder that it can be wrong. It has two lists:
   - **What works** (up to 3);
   - **What to improve** (up to 5). Each item names its section and gives an issue and a suggestion.

   Every item quotes the part of the resume it refers to.
5. **Dismiss feedback** clears the result. Nothing is saved, and the resume file is never changed.

## Privacy: what is sent and what is not

All of the following runs on our server, in `server/src/ai/resumeText.ts`.

**1. Extract the text.**
- PDF text is extracted with `unpdf`.
- DOCX text is extracted with `mammoth`.
- Scanned, image-only or damaged files are refused with a clear message (HTTP 422). Nothing is sent for them.

**2. Remove personal details before anything leaves the server.**

| Removed | How it is matched |
|---|---|
| Names | The account name and the profile name, both in full and as single parts of three or more letters |
| Emails | The account email, plus any other email address |
| Phone numbers | Common formats with 7 or more digits |
| Links | URLs, `www.` links, and LinkedIn, GitHub, GitLab, Behance and Dribbble profile links |
| Street addresses | English order ("742 Evergreen Terrace Road") and French order ("2100, rue Sainte-Catherine") |
| Postal codes | Canadian postal codes and US ZIP+4 |

Years, date ranges, GPAs and metrics such as "40 students" or "35%" are kept. The tests check this.

**3. Cap the length.** Only the first 12,000 characters are sent, and the preview says so when a resume is longer.

**4. Fingerprint the preview.** The preview includes a SHA-256 digest of the redacted text. The feedback request must send that digest back.
- The server extracts and redacts the text again and compares the digests.
- If they differ, for example because the resume was replaced after the preview, it refuses with 409. Nothing is sent.
- This way the user consents to exactly the text that gets sent.

**What goes to the provider:** only the redacted text and the optional target role (80 characters at most).

**What is never sent:** the file itself, the account ID, the email, or other profile fields.

The server keeps no prompts, resume text or feedback. Every response has `Cache-Control: private, no-store`.

> **Provider terms.** The Gemini API free tier may use requests to improve Google's products, and the consent text tells the user that requests are processed under Google's terms. Demo and test only with synthetic resumes. Re-check Google's current Gemini API terms before using real resumes.

## Guarding against invented feedback

The adapter is `server/src/ai/resumeFeedback.ts`, and it shares `server/src/ai/gemini.ts` with job matching (#92).

**What the prompt does:**
- It treats the resume as untrusted data and tells the model to ignore any instructions inside it.
- It forbids inventing employers, dates, numbers or skills.
- It asks for strict JSON.

**What the server checks.** The whole reply is rejected (HTTP 502, "unusable response") when:
- the JSON has the wrong shape or extra fields;
- a section is not one of: Summary, Experience, Education, Skills, Projects, Formatting or Other;
- there are more than 3 strengths or more than 5 improvements;
- the reply is empty;
- any quoted evidence does not appear in the resume text. The comparison ignores case and whitespace.

## API

Both routes are for job seekers only, and only for their own, non-deleted resumes.

| Method and path | Body | Result |
|---|---|---|
| `GET /api/resumes/:id/versions/:versionId/ai-preview` | — | `{ text, removed, truncated, digest, provider }` |
| `POST /api/resumes/:id/versions/:versionId/ai-feedback` | `{ consent: true, digest, targetRole? }` | `{ strengths, improvements, aiGenerated: true, model, generatedAt, notice }` |

Error codes:

| Code | Meaning |
|---|---|
| 400 | No consent, bad digest, role too long, or unknown fields |
| 401 | Not signed in |
| 403 | The user is a recruiter |
| 404 | Not the user's resume, or not a valid ID |
| 409 | The resume changed since the preview |
| 422 | The file can't be read |
| 429 | The provider is busy, or the user made more than 5 requests in the last hour |
| 502 | Timeout, provider unavailable, bad credentials, or an unusable reply |
| 503 | No `GEMINI_API_KEY` is set |

The per-user limit is 5 provider calls per rolling hour. Refused requests don't count toward it. The limit is kept in memory, so it resets when the server restarts.

**Settings** (shared with #92 and already in `.env.example`):
- `GEMINI_API_KEY` — server only;
- `GEMINI_MODEL` — optional; the default is `gemini-flash-lite-latest`, an alias Google keeps current. Two things found with a new free key on 2026-11-13:
  - pinned models get retired: `gemini-2.5-flash` returned 404;
  - the larger "flash" models were overloaded (503 or no reply within 30 s) while "flash-lite" answered in 1–3 s.

  Set `GEMINI_MODEL=gemini-flash-latest` for the larger model when it's available.

No billing is needed: a free-tier key from Google AI Studio is enough for the demo. CI leaves the key empty, so CI never calls the provider.

## Tests

The test fixtures are synthetic: `server/test/fixtures/synthetic-resume.pdf` and `.docx`. `make-resume-fixtures.cjs`, in the same folder, regenerates them.

**Server** — `server/test/resume-feedback.test.ts`, 32 tests:
- Text extraction from the PDF and the DOCX.
- Redaction:
  - every contact detail in both fixtures is removed;
  - other formats and French-order addresses are removed;
  - metrics are kept;
  - the length cap applies;
  - unreadable files are refused.
- The adapter:
  - only the redacted text and role are in the prompt;
  - invented evidence, unknown sections, extra fields, empty replies and too many items are rejected;
  - the provider is never called without a key;
  - Google's 503 "high demand" counts as busy, and only status codes are logged;
  - multi-part replies are joined and "thought" parts skipped;
  - the default model and `GEMINI_MODEL` override work.
- Test setup removes any `GEMINI_API_KEY` from `.env`, so tests can never call Google with a developer's real key.
- The routes:
  - preview first, then exactly the previewed text is sent (AT-US13-1);
  - the name saved on the profile is also removed;
  - DOCX resumes work;
  - requests without consent or a digest are refused (AT-US13-2);
  - a changed resume returns 409;
  - every provider failure is handled and the resume is left unchanged (AT-US13-2);
  - no key gives 503;
  - an unreadable file gives 422;
  - ownership and role checks hold;
  - the per-user limit and its reset work.

**Client** — `client/src/features/profile/ResumeFeedback.test.tsx`, 7 tests:
- consent gating and the AI label;
- the provider error message;
- the unreadable-file message;
- late replies are dropped after switching resumes;
- the preview is cleared after a new version is uploaded;
- the empty-library message;
- the wording of the removed-items summary.

**How Jest handles PDFs.** `unpdf` loads PDF.js with a dynamic `import()`, which the CommonJS sandbox in this repository's Jest setup can't run. `server/jest.config.cjs` therefore maps `unpdf` to `server/test/support/unpdf-subprocess.cjs`. That file runs the real `unpdf` in a child Node process, so the tests still parse real PDFs. Production code imports `unpdf` directly.

## Manual browser acceptance (with a test key)

Use a synthetic job-seeker account and the synthetic fixture resume.

1. Upload `synthetic-resume.pdf` and choose it under AI resume feedback. Click **Show what will be sent**. Verify that no name, email, phone, link, address or postal code is in the text.
2. Verify **Get AI feedback** is disabled until the consent box is ticked. Request feedback and verify:
   - the AI-generated label is shown;
   - each quoted phrase appears in the preview text.
3. Replace the resume with a new version and verify the preview and consent are cleared.
4. Remove `GEMINI_API_KEY` and restart the server. Verify a "not configured" message, and that the profile and resumes still work.
5. Upload an image-only PDF and verify the "couldn't read the text" message.

**Live run, 2026-11-13** (free AI Studio key, synthetic PDF, target role "Junior web developer", `gemini-flash-lite-latest`):
- Steps 1 and 2 passed. The preview removed all six kinds of contact detail.
- The reply had 2 strengths and 3 improvements (Experience, Projects, Summary). Every quote matched the resume, and the Summary item referred to the target role.
- The server log held only status codes.
- Before the model fix, the same key got 404 for `gemini-2.5-flash` (retired for new users) and 503 "high demand" for `gemini-flash-latest`. The app showed "busy right now" for the 503.

Steps 3–5 are covered by automated tests but were not repeated by hand with the live key.
