# Sprint 1 AI Usage Log

**Team member:** Ahmad Malli  
**Sprint:** 1  
**Project:** CareerConnect

## Exchange 1 — Control the Scope

### Student Prompt

> We have one day before the Sprint 1 monitoring lab. Limit the work to Sprint 1. Based on CareerConnect, what should I personally finish if I own the 15-story requirements package plus profile management and resume upload?

### AI Response

Prepare two evidence groups:

1. Finalize a traceable 15-story catalog with:
   - Provenance
   - Priorities
   - Estimates
   - Target sprints
   - Task breakdowns
   - GitHub Issues

2. Implement only a thin profile/resume vertical slice:
   - View/edit a synthetic job-seeker profile
   - Validate the profile
   - Upload/list/delete synthetic PDF or DOCX resumes
   - Test the API/UI

Do **not** implement:

- Search
- Applications
- Dashboards
- Reminders
- Recruiter workflows
- The AI feature yet

### Student Follow-Up

> Keep future stories in the plan but make it obvious they are not implemented.

### AI Refinement

Add a **Target sprint** column and a **Sprint 1 commitment statement**.

Schedule the later backlog without creating code for it. In the demo, distinguish:

- **Planned**
- **Done**

---

## Exchange 2 — Validate the Final 15 Stories

### Student Prompt

> Check whether a final set of five specification stories, eight selected AI candidates, and two human-team ideas satisfies the tutorial instructions.

### AI Response

It satisfies the requested count and preserves provenance if each story is labeled honestly.

Keep the original ten AI candidates in a separate source file, document which were selected or deferred, and retain the meeting record for the human ideas.

> **Never relabel AI output as team-generated.**

### Student Follow-Up

> What should be checked before approval?

### AI Refinement

Check:

- User-story syntax
- Unique user value
- Testable acceptance criteria
- Duplicates
- Dependencies
- Priority
- Estimate
- Feasibility within four sprints

Also confirm that:

- At least one selected story covers generative AI.
- At least one story is genuinely team-generated.

---

## Exchange 3 — Design the Profile API

### Student Prompt

> Propose the smallest Sprint 1 profile API that can be demonstrated tomorrow and later connected to authentication and PostgreSQL.

### AI Response

Use:

- `GET /api/profile`
- `PUT /api/profile`

for one synthetic demo identity.

Validate:

- Full name
- Headline
- Location
- At most 20 skills

Keep the store behind a small interface so it can later be replaced by Prisma.

State explicitly that authenticated ownership is an **integration gap**, not completed functionality.

### Student Follow-Up

> How do I avoid making the prototype look production-ready?

### AI Refinement

Put the limitations in:

- The UI footer
- The demo document
- The pull-request description

Explicitly state:

- Synthetic data
- In-memory persistence
- Server-restart reset
- No real personal information

---

## Exchange 4 — Design Resume Handling Safely

### Student Prompt

> What rules should the resume upload prototype enforce without building production storage?

### AI Response

The prototype should:

- Accept only PDF and DOCX MIME types.
- Cap files at **5 MB**.
- Expose only metadata in the list.
- Allow removal.
- Avoid committing or demonstrating real resumes.
- Avoid persisting file bytes for Sprint 1.

Record these as later requirements:

- Authenticated ownership
- Malware scanning
- Secure object storage
- Retention
- Access logging

### Student Follow-Up

> Is checking the filename extension enough?

### AI Refinement

No.

The prototype should:

1. Check the browser `accept` list.
2. Enforce a server-side MIME allowlist.
3. Enforce a server-side size limit.

Production will still require content inspection because MIME values can be spoofed.

---

## Exchange 5 — Plan the Implementation

### Student Prompt

> Give me a reviewable implementation sequence using React, TypeScript, Express, Jest, React Testing Library, and Supertest.

### AI Response

1. Create a workspace with separate client and server packages.
2. Build and test the in-memory stores and Express routes.
3. Add the React profile form and resume library.
4. Add success/error states and accessible labels.
5. Add API and component tests.
6. Add demo/acceptance evidence.
7. Run tests and production builds before opening a PR.

### Student Follow-Up

> What belongs outside this PR?

### AI Refinement

Keep the following outside this PR:

- Authentication
- Prisma migrations
- PostgreSQL
- Cloud file storage
- Deployment
- Gemini integration
- Search
- Applications
- Dashboards
- Recruiter features
- Later-sprint stories

---

## Exchange 6 — Decide the Tests

### Student Prompt

> Which tests give strong Sprint 1 evidence without pretending we finished integration?

### AI Response

### API Tests

Use Supertest to test:

- Health endpoint
- Valid profile updates
- Invalid profile rejection
- Valid PDF upload/list/delete
- Invalid file rejection

### React Tests

Use React Testing Library to verify that:

- The profile heading renders.
- The resume heading renders.

### Build Validation

Run:

- TypeScript checks
- Vite production builds

Keep the authentication gap documented.

### Student Follow-Up

> What manual checks should we do in the lab?

### AI Refinement

Perform the following manual checks:

1. Load the page.
2. Edit a profile field.
3. Save the profile.
4. Observe success feedback.
5. Attempt to upload a `.txt` file and verify rejection.
6. Upload a small synthetic PDF/DOCX.
7. Verify the displayed:
   - Name
   - Size
   - Date
8. Remove the resume.
9. Explain that data resets on server restart.

---

## Exchange 7 — Validate and Reflect

### Student Prompt

> Help me explain how AI output was validated instead of accepted blindly.

### AI Response

Explain that the team:

- Compared the planning artifacts to the official brief.
- Preserved story provenance.
- Manually reviewed scope and dependencies.
- Inspected the generated code.
- Ran six automated tests.
- Completed server and client production builds.
- Documented prototype gaps.
- Left the PR open for teammate review.

Also disclose any validation limitation, such as an unavailable remote browser, rather than claiming a visual test that did not occur.

### Student Follow-Up

> What decisions were modified after validation?

### AI Refinement

The following decisions were changed or clarified after validation:

- The broad product plan was narrowed to a Sprint 1 vertical slice.
- Permanent storage was deferred.
- No real resume data was used.
- Authentication was treated as a branch dependency.
- The generated conversation was labeled reconstructed.
- Merging was left to human review.

---

# Personal Validation Notes

- I should use synthetic files and data during the demonstration.
- I should show the GitHub Issues, Project board, commits, open PR, tests, and AI log.
- I should say **"planned"** for later stories and **"implemented"** only for verified Sprint 1 work.
- I should ask a teammate to review the PR before merge.

### Relevant output

The first TypeScript build exposed a client project-reference/no-output conflict. The assistant changed the client build to `tsc --noEmit && vite build` and removed the invalid reference. The development watcher also hit a workspace IPC permission restriction, so the already-built server was used for local API execution while Vite served the client.

### Validation and decision

All automated tests and production builds passed after the configuration fix. The IPC restriction affects the managed workspace watcher, not the built server or the documented standard local command. The fix was accepted; the environment-specific limitation was disclosed.

### Reflection

Recording the failed checks and the exact fix provides stronger AI evidence than presenting only the final code.

