# Ahmad Malli — Sprint 3 AI usage log

This entry records the actual AI-assisted work for issue #92. No human hours or personal reflection were supplied, so neither is estimated here.

## Task and prompt

GitHub issue #92 requests an optional AI job-matching suggestion for job seekers, with explicit consent, owned resume and active-job checks, explainable evidence, privacy safeguards, recoverable provider errors, mocked tests, documentation, and a Sprint 4 continuation plan. Ahmad's instruction in this conversation was: “just work man finish”.

## AI-assisted output and changes

The assistant inspected the current main-branch job, resume, profile, and application contracts. It proposed a server-side Gemini adapter and authorized endpoint; a job details UI requiring resume selection and opt-in; structured evidence limited to saved profile skills and exact phrases from the job description; validation and tests; and privacy/acceptance documentation.

A deliberate scope decision keeps uploaded resume bytes out of the model request. The selected resume is an ownership and consent gate for this starter slice. That constraint and the remaining decision about resume text extraction are documented for Sprint 4.

## Validation and review

The branch contains mocked provider and route authorization tests. No live model call, real key, real resume, browser acceptance, local build, or test execution is claimed in this entry. Teammate review is pending. Update this section with actual command output and browser evidence after running the checks.

## Decision record

Ahmad requested a change to D-003 from AI resume feedback to AI job matching. The repository decision log says it records only team-approved decisions, so this work adds a proposal note and does not represent the team as having approved the change. See docs/decisions/proposals/D-003-ai-job-matching.md.
