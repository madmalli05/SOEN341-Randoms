# Sprint 2 AI Usage Log

**Team member:** Soudabeh Zabihi-Torbati (GitHub `soudabehzt`)  
**Sprint:** 2  
**Project:** CareerConnect

This log covers the AI use about a login error seen while testing locally, and about how Soudabeh's #42 work fits with Maliheh's open PR #78. Other Sprint 2 AI use is not included in this file.

## Entry AI-001

**Task ID/Title:** #42 application submission and status tracking: "Please log in." error while testing locally  
**Date:** 2026-10-22 (EDT, about 17:01)  
**Purpose of AI Use:** Understand why the app showed "Please log in." on the profile page even though it said I was signed in.  
**AI Tool:** Claude (claude.ai, model Claude Opus 5.5), with read-only access to the team repository through GitHub  
**Related Issue/PR/File:** #42; `server/src/auth.ts`, `server/package.json` (`dev` script), `docs/lab-2/RUN_AND_DEMO.md`  
**Responsible Person:** Soudabeh Zabihi-Torbati

### Complete prompt or chat link

No stable chat link is recorded. The prompt I sent, exactly as typed, with a screenshot of the profile page showing "Signed in as ..." and the red "Please log in." message:

```text
why am i getting this error about the old code even tho i am logged in
```

### Relevant AI response

Summary of what Claude explained:

- It is not a bug in my #42 code. Login sessions are only stored in the server's memory (`AuthStore` in `server/src/auth.ts`), so every server restart clears them. `docs/lab-2/RUN_AND_DEMO.md` already says sessions end when the server restarts.
- `npm run dev` runs the server with `node --watch`, so it restarts by itself whenever a file in `server/` changes, and also when I stop and start `npm run dev`.
- The open browser tab still showed my old signed-in state and profile, but the server no longer recognized the session, so its requests got a 401 "Please log in." answer.
- Fix: log out and log back in (or refresh the page and sign in again). Accounts and profiles are saved to disk, so nothing is lost. Keeping logins across restarts would be a change to the login code, not part of #42.

### AI-suggested content

No code. Only the explanation and the steps to log in again.

### Validation

<!-- Fill in what you actually checked yourself, for example: -->
<!-- - Logged out and back in, and the "Please log in." message went away. -->
<!-- - Read the "Sessions end when the server restarts" line in docs/lab-2/RUN_AND_DEMO.md. -->
<!-- Delete anything you did not actually do. -->

### Decision

<!-- Accepted / Modified / Rejected, and why. Example: "Accepted. No code change; I log in again after the server restarts." -->

### Reflection

<!-- One or two sentences in your own words. -->

## Entry AI-002

**Task ID/Title:** #42 application submission and status tracking: compatibility with PR #78 (recruiter workflow)  
**Date:** 2026-10-22 (EDT, about 16:50 to 16:55)  
**Purpose of AI Use:** Find out whether my applications backend and Maliheh's PR #78 can be merged together as is, or what has to change first.  
**AI Tool:** Claude (claude.ai, model Claude Opus 5.5), with read-only access to the team repository through GitHub  
**Related Issue/PR/File:** #42, #43, PR #78; `server/src/routes/applications.ts`, `server/src/applicationStore.ts` (my branch `soudabeh/sprint2`); `server/src/applications.ts`, `server/src/app.ts`, `server/src/routes/recruiter.ts`, `client/src/features/recruiter/api.ts` (PR #78)  
**Responsible Person:** Soudabeh Zabihi-Torbati

### Complete prompt or chat link

No stable chat link is recorded. The prompts I sent, exactly as typed:

```text
my and malihehs part are they compatible right away or we need to adjust. asking this sin ce u have her pr
```

```text
what happens if we just use heras? how much of my part is done
```

### Relevant AI response

Summary of what Claude reported after reading PR #78 (read only, nothing was pushed or commented on GitHub):

- Both branches follow the Sprint 2 API contract: same routes (`POST /api/jobs/:jobId/applications`, `GET /api/applications`, `GET /api/applications/:id`, `PATCH /api/applications/:id/status`), same request body, same five statuses and the same status history format.
- Maliheh's job store already has the `find` and `listActive` methods my code needs, so her jobs can replace my fixture jobs.
- Not compatible as is:
  1. PR #78 contains its own applications backend (`server/src/applications.ts`) on the same routes as mine, so only one can stay.
  2. Field names differ: her dashboard expects `resume.id` and `candidate.fullName`, mine uses `resume.resumeId` and `candidateName`.
  3. PR #78 blocks deleting a resume attached to an application (409). Mine allows it and keeps a copy of the submitted version. The team has to pick one.
  4. PR #78 adds roles; once merged, my apply route needs a check so recruiters cannot apply.
  5. PR #78 keeps jobs and applications in memory, so they are lost on restart. #42 requires applications to survive a restart.
- Using her version: her backend would still need disk persistence, a job seeker page and the #42 tests. Since PR #78 is linked to #43, more of the #42 work would show under her issue.
### AI-suggested content

A comparison table (use mine vs use hers) and a short message to send Maliheh asking her to drop her `applications.ts` in favour of mine, and which resume deletion rule to keep.

### Validation

<!-- Fill in what you actually checked yourself, for example: -->
<!-- - Opened PR #78 on GitHub and confirmed server/src/applications.ts exists and uses the same routes. -->
<!-- - Compared the Applicant type in client/src/features/recruiter/api.ts with my Application type. -->
<!-- Delete anything you did not actually do. -->

### Decision

<!-- Accepted / Modified / Rejected, and why. Example: "Modified. I agree to keep my backend, but the deletion rule is still open until Maliheh answers." -->
<!-- Add Maliheh's actual reply and the date once she answers. -->

### Reflection

<!-- One or two sentences in your own words, for example what you learned about coordinating overlapping PRs. -->
