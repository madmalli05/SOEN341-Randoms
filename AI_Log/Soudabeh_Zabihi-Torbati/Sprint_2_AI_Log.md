# Sprint 2 AI Usage Log

**Team member:** Soudabeh Zabihi-Torbati (GitHub `soudabehzt`)  
**Sprint:** 2  
**Project:** CareerConnect

This log covers the AI use about how Soudabeh's #42 work fits with Maliheh's open PR #78. Other Sprint 2 AI use is not included in this file.

## Entry AI-001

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

- Talked with Maliheh about the overlap between my applications routes and the `server/src/applications.ts` file in her PR #78.

### Decision

Accepted. Maliheh and I decided to keep my part, so my applications backend is the one used for #42 and only one version of the applications routes stays.

### Reflection

Two of us were building the same routes on separate branches, which would have turned into a merge conflict late in the sprint. Looking at the open PRs early and agreeing on who owns which file saved us from redoing work.
