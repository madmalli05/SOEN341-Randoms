# Sprint 1 AI Usage Log

**Team member:** Ahmad Malli  
**Sprint:** 1  
**Project:** CareerConnect

## Entry AI-001 - Repository foundation

**Date:** 2026-09-20  
**AI Tool:** ChatGPT Work with GitHub

### Complete prompt

```text
@GitHub start building it with all requirement,also with a md file specifically made so you(Chatgpt) can communicate with any other ai the team members use,including updates,instructions,change logs,anything useful
```

### Relevant output and use

The assistant created the initial documentation structure, AI handoff protocol, templates, and traceable backlog foundation. The repository commits contain the full resulting artifacts.

### Validation, modification, and decision

The files were compared with the official Sprint 1 brief and AI-disclosure requirements. Unknown team names, dates, decisions, tests, and brainstorming results were left as TBD. The foundation was accepted for team review, not treated as final approval.

### Reflection

AI accelerated setup, but estimates, ownership, team ideas, and technical choices required human confirmation.

## Entry AI-002 - Ten candidate user stories

**Date:** 2026-09-20  
**AI Tool:** ChatGPT

### Complete prompt and response

The exact generation prompt and all ten returned stories are preserved in `docs/ai/AI_GENERATED_USER_STORIES.md`.

### Validation, modification, and decision

Candidates were checked for user-story syntax, unique value, testable acceptance criteria, and relevance. The team later selected eight, deferred two, and combined them with five specification-derived and two team-generated stories. Provenance remains explicit.

### Reflection

AI broadened the option set but did not replace the required human brainstorming or approval.

## Entry AI-003 - Sprint 1 scope and implementation

**Task:** Prepare Ahmad's Sprint 1 work only  
**Date:** 2026-09-24  
**AI Tool:** ChatGPT Work with GitHub

### Complete prompt

```text
a lot of updates and a lot of stuff pushed to the repo ,sprint 1 is tomorrow prepare everything on my part(only for sprint 1)btw theres project boards in the repo as well,simulate an ai conversation as well as needed and as appropriate(even if you need to go in steps) @GitHub (the teacher told us if you dont have extensive chats with ai,let ai make possible back and forth prompts in a seperate file kept locally on our devices)
```

Additional scope instruction:

```text
make sure to only complete only up to and including sprint 1 requirement ,dont finish the whole project in one go
```

### Relevant AI output

- Audited the repository, teammate planning branch, Issues, stack decision, and disclosed ownership from the supplied messages.
- Finalized Ahmad's 15-story planning evidence with provenance, priority, Fibonacci estimate, target sprint, dependencies, and task breakdown.
- Built only US-03/US-04: profile view/edit/validation and PDF/DOCX resume upload/list/removal.
- Added an Express API, React UI, automated tests, demo guide, handoff, contribution record, and changelog.
- Produced a separate local reconstructed practice conversation, clearly labeled as reconstructed and not committed as historical evidence.

### Human modifications and constraints

- Narrowed the generated plan to a Sprint 1 vertical slice instead of scaffolding the whole application.
- Used one synthetic in-memory identity because the authentication branch belongs to another teammate.
- Deferred PostgreSQL/Prisma, object storage, malware scanning, deployment, Gemini, and every later-sprint feature.
- Prohibited real resumes or personal data.
- Kept the pull request open for teammate review instead of merging automatically.

### Validation

- Reviewed requirements and provenance against the repository's final catalog.
- Inspected generated client/server code and prototype boundaries.
- Ran 5 Supertest cases: health, valid profile update, invalid profile rejection, resume upload/list/delete, and invalid file rejection.
- Ran 1 React Testing Library rendering test.
- Ran server TypeScript and client TypeScript/Vite production builds.
- Attempted remote visual QA; recorded the `ERR_BLOCKED_BY_CLIENT` localhost limitation and retained a local manual demo checklist.
- Verified that no secrets, real resumes, database claims, or later-sprint implementations were included.

### Decision

Accepted with modifications as a reviewable Sprint 1 proposal. Human teammate review, local visual demonstration, authentication integration, and Project-board verification remain required.

### Reflection

AI was most useful for converting the brief into traceable planning and rapidly producing a testable slice. The key human responsibility was controlling scope and correcting any implication that a prototype was production-ready or that planned stories were completed.

## Entry AI-004 - Test/debug cycle

**Date:** 2026-09-24  
**AI Tool:** ChatGPT Work

### Prompt represented by the implementation request

```text
Implement and validate Ahmad's Sprint 1 profile/resume slice with the approved React/TypeScript and Express stack. Stop at Sprint 1 and preserve honest evidence of failures, fixes, and remaining gaps.
```

### Relevant output

The first TypeScript build exposed a client project-reference/no-output conflict. The assistant changed the client build to `tsc --noEmit && vite build` and removed the invalid reference. The development watcher also hit a workspace IPC permission restriction, so the already-built server was used for local API execution while Vite served the client.

### Validation and decision

All automated tests and production builds passed after the configuration fix. The IPC restriction affects the managed workspace watcher, not the built server or the documented standard local command. The fix was accepted; the environment-specific limitation was disclosed.

### Reflection

Recording the failed checks and the exact fix provides stronger AI evidence than presenting only the final code.

