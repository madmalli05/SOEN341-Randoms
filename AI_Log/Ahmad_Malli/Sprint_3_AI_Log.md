# Ahmad Malli — Sprint 3 AI usage log

This log records the actual AI-assisted work for issue #92 (PR #98). Human hours and a personal reflection are Ahmad's to add; none are estimated here.

## Session 1 (November 12, 2026): first implementation

**Task and prompt.** Issue #92 asks for an optional AI job-matching suggestion for job seekers: explicit consent, owned-resume and active-job checks, explainable evidence, privacy safeguards, recoverable provider errors, mocked tests, documentation and a Sprint 4 plan. Ahmad's instruction was: "just work man finish".

**AI output.** The assistant inspected the job, resume, profile and application contracts on `main` and produced: a server-side Gemini adapter and authorized endpoint; a job-details UI requiring a resume choice and opt-in; structured evidence limited to saved profile skills and exact job-description phrases; tests; and privacy/acceptance docs.

**Decision.** Uploaded resume bytes are not sent to the model. The selected resume is a consent and ownership gate for this starter slice; resume text extraction is left for Sprint 4.

**Validation at the time.** None run on the full repository. GitHub Actions then failed the build.

## Session 2 (November 13, 2026): fixing PR #98

**Prompt.** Ahmad asked the assistant (Claude Code) to fix PR #98 after a review of what was left in Sprint 3.

**Problems the assistant found.**

1. CI failed: `server/src/routes/matchSuggestions.test.ts` used partial fixtures that broke the strict `tsc` build.
2. The server tests never ran: server Jest only reads `server/test/`, so CI ran 72 tests, the same as `main`.
3. The MVP doc said the headline, company and location were sent to the provider; the code sends only skills and the job title, category and description.
4. `.env.example` had no AI settings, and the suggestions panel had no styles.

**Changes accepted.** Tests moved to `server/test/match-suggestions.test.ts` and rewritten as real-database API tests with an injected mock provider (new `matchSuggestions` option on `createApp`). A request with no saved skills is now refused before the provider is called. Adapter and route reformatted for readability with unchanged behavior. Two client tests added (provider error keeps Apply usable; no resume means no request). Doc, `.env.example` and CSS fixed.

**Validation actually run.** Server 96/96 and client 42/42 tests, both builds, a mutation check on resume ownership, and a local browser check of consent gating and the no-key error. Details and the screenshot are in `docs/sprint-3/AI_JOB_MATCHING_MVP.md`. No live model call, real key or real resume was used.

**Still open.** Teammate review; team decision on the D-003 proposal; browser cases that need a real key; Sprint 4 items listed in the MVP doc.
