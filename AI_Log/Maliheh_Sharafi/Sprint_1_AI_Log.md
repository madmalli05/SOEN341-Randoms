# Sprint 1 AI Usage Log

**Team member:** Maliheh Sharafi  
**Sprint:** 1  
**Project:** CareerConnect

## Entry AI-001

**Task ID/Title:** Technology Stack Evaluation  
**Date:** 2026-09-21  
**Purpose of AI Use:** Evaluate architecture and select the most suitable technology stack for the project.  
**AI Tool:** Microsoft Copilot  
**Related Issue/PR/File:** Architecture & Technology Stack Selection  
**Responsible Person:** Maliheh Sharafi

### Complete prompt or chat link

```text
Evaluate software architecture and technology stack options for a web-based Job Portal with a 5–6 member team and a 7-week deadline. The project includes authentication, resume management, job postings, application tracking, notifications, and at least one Generative AI feature. Compare multiple stacks, prioritize free technologies, and recommend the best option.
```

### Relevant AI response

```text
Recommended Stack:
- React + TypeScript
- Node.js + Express.js
- PostgreSQL + Prisma
- JWT Authentication
- Cloudinary Storage
- Google Gemini API
- Vercel + Render

Reason:
- Free or generous free-tier services
- Team is already familiar with React and Node.js
- Fast development within 7 weeks
- Easy integration between components
- Suitable for implementing AI-powered resume feedback or job matching
```

### AI-suggested content

The AI recommended using React, Node.js, PostgreSQL, Prisma, and Gemini AI because they are free, integrate well together, and match the team's existing experience.

### Validation

I reviewed the suggested stacks and compared them based on learning curve, development speed, free-tier availability, and AI integration. Since the team is already familiar with React and Node.js, the recommended stack seemed the most practical.

### Decision

Shared the recommendation with the team and waiting for feedback before making a final decision.

### Reflection

The AI made it easier to compare different technology stacks and quickly narrow down the most suitable options for the project.

## Entry AI-002

**Task ID/Title:** Requirements Coverage Analysis for CareerConnect User Stories  
**Date:** 2026-09-21  
**Purpose of AI Use:** Review user stories against the provided system feature requirements and identify which requirements were fully covered, partially covered, or not covered.  
**AI Tool:** Microsoft Copilot  
**Related Issue/PR/File:** User Stories Coverage Review   
**Responsible Person:** Maliheh Sharafi 

### Complete prompt or chat link

```text
Analyze the coverage of the system features by the provided user stories (US-01 to US-05 and AI-01 to AI-10).
Classify each system feature as:
- Fully Covered
- Partially Covered
- Not Covered
For partially covered features, provide a brief explanation. For not covered features, list only the feature name.
Do not suggest new user stories, acceptance criteria, or improvements. Only evaluate coverage.
```

### Relevant AI response

```text
Fully Covered Features

- User registration, authentication, and profile management
- Resume upload and management
- Job posting management for recruiters
- Job search and filtering capabilities
- Job application submission
- Application status tracking (Applied, Interview, Offered, Rejected)
- Application history dashboard
- Saved jobs and favourites
- AI-assisted resume feedback or job matching suggestions
- At least one Generative AI feature

Partially Covered Features

- Notifications and reminders for application deadlines
  - AI-06 covers the existence and display of reminders, but the user story and acceptance criteria do not clearly specify how reminders are generated, delivered, or triggered.
Not Covered Features

- None
```
### AI-suggested content

The AI mapped each system feature to the available user stories and identified:
- 10 fully covered features
- 1 partially covered feature
- 0 uncovered features

The AI concluded that all required system features were represented by at least one user story.

### Validation

I compared the system requirements with the existing user stories and confirmed that all features were covered. The notifications feature may need more detail later.

### Decision

Accepted as a reference. Any new user stories should either add implementation details or cover functionality not already included.

### Reflection

The AI made it easier to check feature coverage and helps me avoid suggesting user stories that have already been identified.

## Entry AI-003

**Task ID/Title:** User Story Selection and Prioritization  
**Date:** 2026-09-23  
**Purpose of AI Use:** Evaluate 20 candidate user stories and determine a realistic final backlog for a 5-member team working across 4 sprints within a 7–10 week timeline.  
**AI Tool:** Microsoft Copilot  
**Related Issue/PR/File:** User Story Backlog  
**Responsible Person:** Maliheh Sharafi 

### Complete prompt or chat link

```text
I have 20 candidate user stories for CareerConnect (5 specification-derived, 10 AI-generated, and 5 team-generated).

Project constraints:
- 5 team members
- 7–10 week timeline
- 4 sprints
- Must implement and demonstrate User Registration/Login and either Resume Upload or Profile Management
- Must include at least one Generative AI feature
- Must include one additional original team feature

Based on the project requirements and available time, identify the best final set of 15 user stories to implement.

Please:
1. Rank all candidate stories by priority and estimated implementation effort.
2. Recommend which 15 stories should be included in the final backlog.
3. Identify which stories should be deferred as stretch goals.
4. Ensure all required system features are covered.
5. Ensure the selected stories satisfy both the Generative AI requirement and the original team feature requirement.
```

### Relevant AI response

```text
The AI recommended selecting all stories required to satisfy the system specification, retaining AI Resume Feedback as the primary AI feature, including AI Resume Skill Gap Analysis as a team-generated AI enhancement, and adding Company Profile Pages as the original team feature. Lower-priority features such as AI Interview Question Generator, Application Count Visibility, and Interview Activity were deferred as stretch goals.
```

### AI-suggested content

The AI produced a prioritized backlog of 15 stories that covers all mandatory requirements while remaining achievable within the available time and team size. It also identified lower-priority stories that could be implemented only if additional time remained.

### Validation

The recommended backlog was compared against the project specification. Each required system feature was traced to at least one selected user story. The proposed AI features and original team feature were reviewed to confirm they satisfied the project requirements.

### Decision

Accepted as a planning reference and used to create the preliminary final user-story selection. Final approval remains subject to team discussion and review.The AI had originally failed to consider the requirement where one AI feature had to be team's original idea so one of the suggestions was replaced with the team generated story.

### Reflection

The AI helped evaluate whether all 20 candidate stories were realistic for a 7–10 week project. The recommendations made it easier to reduce the backlog to a manageable scope while ensuring that required functionality, AI requirements, and team-generated features were still represented.

## Entry AI-004

**Task ID/Title:** Reconcile story catalog and issue mapping  
**Date:** 2026-09-27  
**Purpose of AI Use:** Align the catalog with recorded source material and preserve the established #13 AI resume feedback, #14 skill-gap analysis, and #15 company profile mapping.  
**AI Tool:** Microsoft Copilot  
**Related Issue/PR/File:** #13–#15; `docs/sprint-1/USER_STORY_CATALOG.md`  
**Responsible Person:** Maliheh Sharafi

### Complete prompt or chat link

```text
Reconcile the owned requirements documents and existing story issues. Preserve the established mapping: #13 AI resume feedback, #14 skill-gap analysis, #15 company profile. Resolve stale names and contradictory scope using existing approved evidence.
```

### Relevant AI response

The AI identified the source mapping as AI-09 to #13, TEAM-01 to #14, and TEAM-04 to #15, and kept AI-08 job matching and AI-10 interview activity as deferred candidates rather than alternate names for those issues.

### AI-suggested content

The AI proposed labeling the 15-story set as a proposed product backlog, separating original candidate IDs and provenance from backlog IDs, and making the three issue mappings explicit in the catalog.

### Validation

Compared the existing catalog with the original AI-generated stories and the independent team-generated story file. The existing team-source text and accept/modify/defer table were preserved.

### Decision

**Modified.** The mapping was used in the local catalog. Team approval of the overall 15-story baseline remains unresolved.

### Reflection

Keeping source IDs visible makes it easier to correct stale issue titles without changing who originated each story or implying additional approval.

## Entry AI-005

**Task ID/Title:** Preserve provenance and recorded decisions  
**Date:** 2026-09-27  
**Purpose of AI Use:** Distinguish specification-derived, AI-generated, and independently team-generated stories while accurately representing accept/modify/defer decisions and provisional status.  
**AI Tool:** Microsoft Copilot  
**Related Issue/PR/File:** `docs/ai/AI_GENERATED_USER_STORIES.md`; `docs/ai/TEAM_GENERATED_USER_STORIES_AND_FEATURES.md`; `docs/decisions/DECISION_LOG.md`; `docs/meetings/MEETING_01.md`  
**Responsible Person:** Maliheh Sharafi

### Complete prompt or chat link

```text
Preserve the original AI-generated stories, genuine independent team brainstorming, and documented accept/modify/reject decisions. Never manufacture human brainstorming or claim an approval that is not recorded.
```

### Relevant AI response

The AI found that the meeting minutes document independent team ideas and AI-story modifications, while final story approval remains open and D-003/D-004 remain provisional. It flagged that D-004 names TEAM-01, TEAM-02, and TEAM-05 as options while the proposed 15-story map includes TEAM-04.

### AI-suggested content

The AI proposed preserving the original AI and team story sources and describing TEAM-04's presence in the proposed backlog as needing confirmation rather than claiming its selection was approved.

### Validation

Compared the source story files, their decision table, Decision Log D-003/D-004, Meeting 01, and the Sprint 1 submission checklist. No human brainstorming or approval was added.

### Decision

**Modified / unresolved.** Provenance and the D-004 discrepancy were retained explicitly. No new team decision was recorded.

### Reflection

The recorded options and decisions do not fully support an approval claim. Keeping the discrepancy visible protects the team record from being silently rewritten to fit the backlog.

## Entry AI-006

**Task ID/Title:** Align story text, acceptance criteria, and planning metadata  
**Date:** 2026-09-27  
**Purpose of AI Use:** Reconcile story descriptions and documented refinements, while identifying which priority, estimate, and target-sprint values lack evidence of team approval.  
**AI Tool:** Microsoft Copilot  
**Related Issue/PR/File:** `docs/sprint-1/USER_STORY_PLANNING.md`; source story files; proposed corrections for #8, #11, and #13–#15  
**Responsible Person:** Maliheh Sharafi

### Complete prompt or chat link

```text
Make story descriptions, acceptance criteria, priorities, estimates, provenance, and target sprints consistent where evidence supports the value. Clearly label unresolved decisions rather than inventing them.
```

### Relevant AI response

The AI identified recorded team modifications: AI-03 adds duplicate-application and deadline checks; AI-06 adds automatic reminder generation and notification display; AI-09 adds an option to save, export, or revisit feedback. It also found the current priorities, story points, and target sprints in the planning draft are not documented as team-approved estimates.

### AI-suggested content

The AI proposed retaining the existing values as explicitly unapproved planning proposals, preserving documented story modifications, and marking reminder channel/timing and the specific AI-09 feedback-retention option as unresolved.

### Validation

Compared the planning draft with the exact AI-generated criteria and the team review table. Did not claim a team estimation session or treat points as hours.

### Decision

**Modified / provisional.** Existing values were retained but labeled proposed; recorded refinements were attributed to the source review, not invented.

### Reflection

A consistent backlog should not imply that estimates or target sprints were approved when the repository leaves the human review checklist open.

## Entry AI-007

**Task ID/Title:** Separate Sprint 1 implementation scope from product backlog  
**Date:** 2026-09-27  
**Purpose of AI Use:** Keep the Sprint 1 implementation slice distinct from the proposed four-sprint, 15-story product backlog.  
**AI Tool:** Microsoft Copilot  
**Related Issue/PR/File:** `docs/sprint-1/FEATURES_AND_SCOPE.md`; `docs/sprint-1/USER_STORY_PLANNING.md`; `docs/sprint-1/SPRINT_PLAN.md`; `docs/meetings/MEETING_01.md`  
**Responsible Person:** Maliheh Sharafi

### Complete prompt or chat link

```text
Keep Sprint 1 implementation scope separate from the full-product backlog. Do not expand implementation to all 15 stories.
```

### Relevant AI response

The AI kept Sprint 1 implementation at US-01 through US-04 and noted that the reviewed meeting minutes did not confirm the exact two-feature demonstration scope. The official brief itself was not present in the checkout.

### AI-suggested content

The AI proposed explicit scope language identifying US-05 through US-15 as later-sprint candidates, not additional Sprint 1 commitments, and marking the locally quoted brief requirement for source verification.

### Validation

Compared the owned scope/planning documents with the Sprint Plan, Meeting 01, and submission checklist. The official brief was not found among inspected repository files.

### Decision

**Modified.** The scope boundary was stated in the local requirements docs. No implementation scope was expanded.

### Reflection

Separating backlog breadth from the current sprint makes it harder to mistake a planning artifact for a delivery commitment.

## Entry AI-008

**Task ID/Title:** Draft story-issue correction proposals  
**Date:** 2026-09-27  
**Purpose of AI Use:** Prepare traceable corrections to stale story titles and acceptance criteria without changing issue ownership, completion status, or the Project board.  
**AI Tool:** Microsoft Copilot  
**Related Issue/PR/File:** Existing story issues #8, #11, #13, #14, and #15; `docs/sprint-1/USER_STORY_PLANNING.md`  
**Responsible Person:** Maliheh Sharafi

### Complete prompt or chat link

```text
Update existing issues when permitted, without changing assignees, completion status, or the Project board. If an issue cannot be edited, include the exact proposed correction in the PR.
```

### Relevant AI response

GitHub issue API and browser requests returned 404 while signed out, so current issue bodies and metadata could not be read or changed. The AI prepared exact local proposed story/acceptance-criteria text for #8, #11, and #13–#15 in the planning document.

### AI-suggested content

The proposals retain the source story wording and criteria, include the documented modifications for #8, #11, and #13, and preserve TEAM-01 and TEAM-04 as team-generated stories for #14 and #15. Priorities, estimates, and target sprints are labeled proposed.

### Validation

Compared each proposal with the relevant original AI/team story text and decision table. Since the actual issues were inaccessible, no claim is made that the proposals match or replace their current bodies.

### Decision

**Modified / pending remote review.** The corrections remain local proposals. No issue or Project edits were made, and no PR was published.

### Reflection

Exact proposed text is useful for later review, but without seeing the current issue body it would be unsafe to claim the issue was reconciled or silently change its metadata.

## Entry AI-009

**Task ID/Title:** Complete and maintain the personal Sprint 1 AI log and PDF  
**Date:** 2026-09-27  
**Purpose of AI Use:** Record material AI work for this requirements task, including its prompt, relevant response, validation, decision, reflection, and limitations; generate the matching PDF.  
**AI Tool:** Microsoft Copilot Chat in VS Code; `md-to-pdf` command-line renderer for PDF export  
**Related Issue/PR/File:** `AI_Log/Maliheh_Sharafi/Sprint_1_AI_Log.md`; `AI_Log/Maliheh_Sharafi/Sprint_1_AI_Log.pdf`  
**Responsible Person:** Maliheh Sharafi

### Complete prompt or chat link
```text
See the shared session prompt above for the requirements task. The follow-up prompt for this log revision was: “Break Entry AI-004 @file:Sprint_1_AI_Log.md into 7 different logs then update then generate its matching PDF”.
```

### Relevant AI response

The AI documented the requirements session, including that history beyond the active session was unavailable. In this follow-up it split that one session into seven task-focused entries, kept the original prompt verbatim once as shared context, and regenerated the PDF. The seven entries are not described as seven separate conversations.

### AI-suggested content

The AI organized the session into catalog reconciliation, provenance/decisions, story criteria and metadata, Sprint 1 scope, issue corrections, AI-log/PDF work, and contribution evidence. It retained the unavailable-history and inaccessible-issue caveats.

### Validation

The original prompt is included verbatim in the shared context for Entries AI-004–AI-010. Each entry has its own purpose, relevant response, AI-suggested content, validation, decision, reflection, responsible person, and links to the shared prompt. The regenerated PDF has a `%PDF-1.4` header, 10 detected pages, and a `%%EOF` marker.

### Decision

**Modified.** The combined AI-004 was split into seven task-focused entries, numbered AI-004 through AI-010, while preserving one-session provenance. The PDF export is part of this log-maintenance task.

### Reflection

Splitting the record by work area makes decisions and validation easier to scan. Keeping one shared prompt and stating that it was one session avoids overstating the amount of AI interaction.

## Entry AI-010

**Task ID/Title:** Prepare personal contribution evidence  
**Date:** 2026-09-27  
**Purpose of AI Use:** Draft a personal contribution record  
**AI Tool:** Microsoft Copilot  
**Related Issue/PR/File:** Update Contribution record  
**Responsible Person:** Maliheh Sharafi

### Complete prompt or chat link

```text
Draft a personal contribution record from attributable repository commits, meeting assignments, and current-session work without inventing hours or dates.  
```

### Relevant AI response

The AI drafted a personal record linking the existing story-source, catalog, AI-log, PDF, and current-session changes to repository evidence. It kept local/unmerged work distinct and did not add hours.

### AI-suggested content

The AI proposed recording the documented planning responsibility and verifiable commit dates, while noting that no issue state, assignee, approval, or merge status should be inferred.

### Validation

Compared the personal record against Meeting 01 and available Git commit metadata. The central contribution log was outside the requested ownership in the original session and was not edited as part of it.

### Decision

**Modified.** The personal contribution record was added with evidence links and explicit status caveats.

### Reflection

Separating personal evidence from the shared contribution summary leaves a clearer audit trail and avoids asserting work that repository history does not establish.