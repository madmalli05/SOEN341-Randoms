# AI Collaboration and Project Handoff

This is the first file every AI assistant and human contributor should read. Its purpose is to let ChatGPT, Claude, Copilot, Cursor, or another assistant continue the work without losing context or confusing AI output with team decisions.

## Project identity

- Course: SOEN 341, Fall 2026
- Product: CareerConnect
- Repository: https://github.com/madmalli05/SOEN341-Randoms
- Primary users: job seekers and recruiters
- Current sprint: Sprint 1
- Repository owner/coordinator: Ahmad Malli
- Project status: foundation and planning
- Approved technology stack: not yet decided

## Source-of-truth order

When information conflicts, use this order:

1. Official course and project instructions
2. Decisions approved by the team and recorded in docs/decisions/DECISION_LOG.md
3. Current GitHub Issues and accepted pull requests
4. Sprint documents under docs/sprint-1/
5. This handoff file
6. AI chat history

Never treat an unapproved AI suggestion as a team decision.

## Non-negotiable rules

- Log every material AI interaction in the responsible member's AI log.
- Include the full prompt and relevant response, or a stable conversation link.
- Record validation, decision, reflection, and responsible person.
- Keep AI-generated requirements separate from team-generated requirements.
- Do not write in docs/ai/TEAM_GENERATED_USER_STORIES_AND_FEATURES.md on behalf of the team.
- Do not invent team members, deadlines, decisions, credentials, test results, or completed work.
- Do not expose secrets, personal data, tokens, or private resume contents.
- Link work to an Issue and use a pull request for review once development starts.
- Update documentation in the same change as the code or decision it describes.

## Current repository state

The repository contains the Sprint 1 documentation structure, issue templates, workflow rules, an initial AI-generated set of 10 candidate stories, five specification-derived base stories, and an initial set of 15 GitHub Issues. The team still needs to approve the final backlog, add original team-generated ideas, assign members, select the technology stack, configure a GitHub Project board, and implement two basic features.

## Reserved provenance categories

- SPECIFICATION-DERIVED: taken directly from the official CareerConnect brief.
- AI-GENERATED: suggested by an AI assistant and logged.
- TEAM-GENERATED: created by the human team during a documented brainstorming meeting.
- TEAM-MODIFIED: originated elsewhere but substantially changed and approved by the team.

Never relabel AI-generated content as TEAM-GENERATED.

## Required update protocol for every AI session

Before work:

1. Read this file, README.md, CHANGELOG.md, and the relevant Issue.
2. Read the latest entries in the decision log and meeting minutes.
3. Check the current branch and open pull requests.
4. Identify unresolved TBD fields that affect the task.

After work:

1. Update the responsible member's AI log.
2. Update CHANGELOG.md when repository content changed.
3. Update the contribution log.
4. Update this file if project status, decisions, interfaces, or next steps changed.
5. Reference the Issue and summarize validation performed.
6. Leave unresolved questions explicitly marked as TBD.

## Handoff entry template

Copy this section to the end of the Session Handoffs table when a meaningful AI-assisted change is completed.

| Date (UTC) | Assistant/tool | Human operator | Issue/PR | What changed | Validation | Next action |
|---|---|---|---|---|---|---|
| YYYY-MM-DD | Tool/model | Name | #N | Concise description | Tests/review performed | Concrete next step |

## Session handoffs

| Date (UTC) | Assistant/tool | Human operator | Issue/PR | What changed | Validation | Next action |
|---|---|---|---|---|---|---|
| 2026-09-20 | ChatGPT Work with GitHub | Ahmad Malli | Repository setup | Created the Sprint 1 repository foundation, traceability documents, and initial backlog structure | Compared against the official Sprint 1 specification and course AI-disclosure requirements | Team reviews the files, supplies membership and dates, and completes human brainstorming |

## Open decisions

- Final team roster and GitHub usernames
- Sprint 1 start and end dates
- Technology stack
- Architecture and deployment approach
- Required generative-AI feature
- Additional original team feature
- Story ownership and estimates
- GitHub Project workflow columns

## Immediate next steps

1. Add all team members and verify access.
2. Conduct and document a no-AI team brainstorming meeting.
3. Approve or replace the initial 15 candidate stories.
4. Assign, estimate, prioritize, and schedule the Sprint 1 work.
5. Select the implementation stack.
6. Implement and demonstrate two basic features.
7. Export every member's Sprint 1 AI log as PDF.
