# Ahmad Malli — Sprint 2 AI log

Conversation
User: I have to finish Sprint 2. What should I do first for my profile and resume
task?
AI: Start by checking the current branch, issue #39, the shared tracker, the
API contract and the merged database work. Separate what already exists from
gaps. Your goal is not to rebuild profile persistence if the PostgreSQL foundation
already stores profile and resume metadata. Make a short checklist: restart
persistence, file lifecycle and access controls, immutable application snapshots,
tests, browser checks, documentation, and review evidence.
User: The profile feature is merged. Does that mean the resume task is finished
too?
AI: Not automatically. A merged feature proves code was integrated, but acceptance still needs evidence. Check that profile edits and resume metadata
survive a real server restart, file bytes remain readable, and one account cannot
view another account’s file. For uploads, test allowed PDF/DOCX types, the
5 MiB boundary, successful replacement, failed replacement preserving the old
file, and removal. Verify replacement keeps the stable library resume ID while
preserving the correct immutable version semantics.
User: Applications keep a copy of the resume, right?
AI: Confirm the data model before saying “copy.” The application should retain
the immutable resumeVersionId selected at submission. Replacing or deleting
the candidate’s current library entry must not mutate that submitted version.
7
Then test retrieval authorization: the recruiter who owns the job may retrieve
the exact version attached to the application; another recruiter and an unrelated
candidate must be denied. Do not broaden candidate-library access just to
support recruiter review.
User: What if the recruiter endpoint is missing?
AI: First compare the current main branch and merged recruiter changes with
the API contract. If an existing merged route already provides the authorization
safely, test and document it instead of adding a duplicate route. If a real gap
remains, implement the smallest read-only lookup that checks current recruiter
role, posting ownership and the application’s exact version reference. Add a
regression test for the unauthorized account and retain the candidate’s owneronly library endpoint.
User: How do I know the database restart test is meaningful?
AI: Use an actual server process boundary. Start the API against a disposable
PostgreSQL database, authenticate, edit a profile, upload a PDF or DOCX,
and record the metadata and bytes. Stop the process completely, start a fresh
process against the same database and file store, log in again, and compare
the profile, resume metadata and downloaded bytes. A new in-memory app
object in the same process is weaker evidence because it may preserve caches or
singleton state.
User: What should I put in the acceptance report if I cannot run the browser
check?
AI: State exactly what ran, the tested commit, environment, commands and
results. Mark browser-only layout checks as blocked if the browser cannot reach
the local server. Do not convert an automated component test into a claim of
visual verification. Link the saved command output and identify the remaining
manual step so a teammate can reproduce it.
User: Should I close my issue once the tests pass?
AI: Follow the team’s definition of done. If peer review, integrated acceptance
or a required manual check is still outstanding, keep the implementation issue
open and request review. If the team explicitly changes ownership or directs
an administrative closure, record that status decision separately from technical
completion and list every remaining human-owned follow-up. Never say a review,
hour total or TA submission detail exists unless someone actually supplied it.
User: How do I document AI help without making the log misleading?
AI: Keep actual prompts and response excerpts in the genuine log. Label
classroom simulation as simulated and keep it distinct from the chronological
record. For each real interaction, record the task, tool, date, related issue,
generated suggestions, what was accepted or changed, validation performed,
and your reflection. Do not invent personal hours or claim that you performed
AI-generated work yourself without review and understanding.
8
User: Can the AI decide that the task is done from merged PRs?
AI: No. Merged PRs establish that changes reached the base branch; they do
not prove all acceptance criteria, teammate review, browser checks, contribution
records or course submission requirements. Use evidence for each criterion and
distinguish passed, blocked and not run. Ask a teammate to review when the
process requires an independent reviewer.
User: What is the useful outcome of this conversation?
AI: A scope-controlled plan and honest evidence record: verify existing integration first; add only tests or code for demonstrated gaps; preserve application
resume snapshots; report actual test results; disclose blocked browser work; and
keep the simulation visibly separate from actual project history. The team and
instructor can then distinguish repository evidence from proposed workflow.
