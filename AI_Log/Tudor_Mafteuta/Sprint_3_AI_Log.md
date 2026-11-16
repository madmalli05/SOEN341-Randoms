# Sprint 3 AI Usage Log

**Team member:** Tudor Mafteuta  
**Sprint:** 3  
**Project:** CareerConnect  
**Responsible person:** Tudor Mafteuta  
**AI tool:** ChatGPT Work  
**Session date:** 2026-11-16  
**Related issue:** [#97 — integration, sprint board and demo coordination](https://github.com/madmalli05/SOEN341-Randoms/issues/97)

## Session scope and provenance

This records a current retrospective planning and demo-preparation session. The seven prompts below were initially suggested by the assistant and subsequently submitted together by Tudor in this session. Responses below are the assistant's relevant answers, organized by prompt. This is not a record of seven earlier sessions.

The output consists of proposed maps, checklists, a blank meeting template and a demo outline. It does not attribute prior feature implementation to Tudor or certify that integration checks, board updates, meetings, tests or demo rehearsals occurred.

Repository context inspected: issue #97, the repository file tree, AI_COLLABORATION.md, CONTRIBUTING.md, AI_Log/README.md and the AI log template. The supplied Sprint 3 brief was also read in the preceding exchange. Feature implementation, CI results and the live project board were not audited.

## Complete submitted request

The user submitted the seven prompts reproduced in full in the entries below, and requested that they be placed in GitHub as an AI log with answers. No earlier dates or completed implementation outcomes are inferred.

## Entry AI-S3-001 — Sprint planning

**Task ID/title:** #97 — Sprint planning  
**Date:** 2026-11-16  
**Purpose:** Planning, retrospective review guidance and demo preparation  
**AI tool:** ChatGPT Work  
**Responsible person:** Tudor Mafteuta  
**Related issue/file:** #97; this log

### Complete prompt

> My Sprint 3 responsibility is integration, project board, and demo coordination for CareerConnect. Help me organize the required features into a table with each story, assigned owner, dependencies, acceptance criteria, and evidence needed for completion.

### Relevant AI response

Use this proposed traceability map. Confirm the detailed criteria against each issue before recording completion.

| Issue / scope | Assigned owner | Dependencies | Proposed acceptance check | Evidence needed |
|---|---|---|---|---|
| #91 Posting lifecycle and authorization | Haroune | Authentication, posting ownership | Authorized recruiters manage their own postings; unauthorized access is denied | Merged PR and executed authorization tests |
| #92 AI job matching | Ahmad | User profiles, available postings, AI configuration | Suggestions are shown for the intended user and failures are handled | Merged PR, test results and demo evidence |
| #93 Notifications and reminders | Soudabeh | Application events and deadline data | Events notify the correct recipient | Merged PR and executed notification tests |
| #94 Recruiter dashboard and applicant review | Maliheh | Postings, applications and statuses | Recruiters review permitted applicants and update statuses | Merged PR and acceptance evidence |
| #95 CI and regression testing | David | Integrated code and test configuration | Required checks run and report results | CI run links and test output |
| #96 Job-seeker application analytics | Amal | Application history and statuses | Summaries agree with the signed-in user's records | Merged PR and analytics test results |
| #97 Integration, board and demo coordination | Tudor | Feature work and supporting records | Sprint records and demo steps agree with verified evidence | Traceability map, documentation and evidence links |

Assignment alone does not establish completion.

### AI-suggested content

A proposed story-to-owner-to-evidence map.

### Modifications

Organized as a log entry. No implementation changes, executed outcomes or historical work claims were added.

### Validation

Compared with the scope and evidence requirements in issue #97 and the repository AI-log guidance. Owner assignments come from the team allocation supplied in the chat; detailed feature acceptance criteria still require checking against their individual issues. No feature tests were run and no completion claim is made.

### Decision

Accepted for inclusion as AI-generated planning/review guidance, as requested by Tudor. Adoption or execution of the suggested actions is not confirmed.

### Reflection

The output provides traceability between assignments and evidence. Tudor's personal assessment of usefulness has not been provided.

---

## Entry AI-S3-002 — Integration

**Task ID/title:** #97 — Integration  
**Date:** 2026-11-16  
**Purpose:** Planning, retrospective review guidance and demo preparation  
**AI tool:** ChatGPT Work  
**Responsible person:** Tudor Mafteuta  
**Related issue/file:** #97; this log

### Complete prompt

> Help me identify integration points between recruiter posting management, applicant review, application analytics, notifications, and AI job matching. What shared data and status changes should the team verify?

### Relevant AI response

Verify the shared user, posting, application, status and notification identifiers. An application must reference the correct applicant and posting. Recruiter access must respect posting ownership. A status update should be consistent in applicant review, job-seeker history and analytics, and should notify the intended recipient where required.

Agree on how archived postings affect existing applications and AI recommendations. Check that AI matching only considers postings eligible under the team's visibility rules. Test cross-account access and repeated actions so duplicate submissions or notifications are handled according to the agreed contract. These are proposed checks, not executed results.

### AI-suggested content

A list of shared entities and cross-feature checks.

### Modifications

Organized as a log entry. No implementation changes, executed outcomes or historical work claims were added.

### Validation

Compared with the scope and evidence requirements in issue #97 and the repository AI-log guidance.  No feature tests were run and no completion claim is made.

### Decision

Accepted for inclusion as AI-generated planning/review guidance, as requested by Tudor. Adoption or execution of the suggested actions is not confirmed.

### Reflection

The output provides specific integration points to verify. Tudor's personal assessment of usefulness has not been provided.

---

## Entry AI-S3-003 — Acceptance evidence

**Task ID/title:** #97 — Acceptance evidence  
**Date:** 2026-11-16  
**Purpose:** Planning, retrospective review guidance and demo preparation  
**AI tool:** ChatGPT Work  
**Responsible person:** Tudor Mafteuta  
**Related issue/file:** #97; this log

### Complete prompt

> Create a checklist for reviewing Sprint 3 acceptance evidence. Distinguish between a written test scenario, an executed test, and a passing CI result, and explain what evidence should link back to each story.

### Relevant AI response

For each story:
- Link its acceptance criteria to at least one test scenario.
- Record preconditions, test data, steps and expected results.
- Keep an unexecuted scenario marked NOT RUN.
- After execution, record the actual outcome, date, environment and tested commit.
- Link failures to defects or follow-up issues.
- Link automated results to the relevant CI run and test names.
- Keep manual UI evidence separate from automated evidence.

A written scenario describes an intended check. An executed test records what actually happened. A passing CI run establishes that the checks included in that run passed on its tested revision; it does not prove that every acceptance criterion or manual flow was covered.

### AI-suggested content

An acceptance-evidence checklist and distinctions between planned, executed and CI checks.

### Modifications

Organized as a log entry. No implementation changes, executed outcomes or historical work claims were added.

### Validation

Compared with the scope and evidence requirements in issue #97 and the repository AI-log guidance.  No feature tests were run and no completion claim is made.

### Decision

Accepted for inclusion as AI-generated planning/review guidance, as requested by Tudor. Adoption or execution of the suggested actions is not confirmed.

### Reflection

The output provides a way to distinguish proposed checks from actual results. Tudor's personal assessment of usefulness has not been provided.

---

## Entry AI-S3-004 — Project board

**Task ID/title:** #97 — Project board  
**Date:** 2026-11-16  
**Purpose:** Planning, retrospective review guidance and demo preparation  
**AI tool:** ChatGPT Work  
**Responsible person:** Tudor Mafteuta  
**Related issue/file:** #97; this log

### Complete prompt

> Help me review whether the Sprint 3 project board agrees with the repository. What should I check for owners, milestone assignments, issue status, merged pull requests, and unresolved dependencies?

### Relevant AI response

Compare the board with Sprint 3 issues #91 through #97. Check that each item has its intended owner, Sprint 3 milestone, appropriate status, and links to relevant PRs and evidence. Distinguish open PRs from merged changes. Check that the tested commit includes the work being described.

For each dependency, identify an owner and whether it is resolved, blocked or awaiting verification. Flag any Done item without adequate evidence rather than assuming a closed issue proves acceptance. Record discrepancies before changing statuses. The current board has not been inspected in this session, so this is a review procedure rather than a board audit.

### AI-suggested content

A procedure for comparing the board with repository evidence.

### Modifications

Organized as a log entry. No implementation changes, executed outcomes or historical work claims were added.

### Validation

Compared with the scope and evidence requirements in issue #97 and the repository AI-log guidance.  No feature tests were run and no completion claim is made.

### Decision

Accepted for inclusion as AI-generated planning/review guidance, as requested by Tudor. Adoption or execution of the suggested actions is not confirmed.

### Reflection

The output provides a method to identify inconsistent project records. Tudor's personal assessment of usefulness has not been provided.

---

## Entry AI-S3-005 — Meeting documentation

**Task ID/title:** #97 — Meeting documentation  
**Date:** 2026-11-16  
**Purpose:** Planning, retrospective review guidance and demo preparation  
**AI tool:** ChatGPT Work  
**Responsible person:** Tudor Mafteuta  
**Related issue/file:** #97; this log

### Complete prompt

> Give me a meeting-minutes template for Sprint 3 integration and demo preparation, with sections for attendees, actual decisions, blockers, action owners, and related issues. Leave unknown information blank.

### Relevant AI response

### Sprint 3 integration and demo meeting

**Date and time:**  
**Location/platform:**  
**Recorder:**  
**Attendees:**  

**Topics discussed:**

**Actual decisions:**

| Decision | Reason | Related issue/PR |
|---|---|---|
| | | |

**Blockers:**

| Blocker | Impact | Owner | Next step |
|---|---|---|---|
| | | | |

**Actions:**

| Action | Owner | Target date | Related issue |
|---|---|---|---|
| | | | |

**Demo preparation notes:**

**Next follow-up:**

Fill this template from an actual meeting or confirmed discussion. Leave unknown information blank. Label an asynchronous discussion as such.

### AI-suggested content

A blank meeting-minutes template.

### Modifications

Organized as a log entry. No implementation changes, executed outcomes or historical work claims were added.

### Validation

Compared with the scope and evidence requirements in issue #97 and the repository AI-log guidance.  No feature tests were run and no completion claim is made.

### Decision

Accepted for inclusion as AI-generated planning/review guidance, as requested by Tudor. Adoption or execution of the suggested actions is not confirmed.

### Reflection

The output provides a structure for recording actual discussions. Tudor's personal assessment of usefulness has not been provided.

---

## Entry AI-S3-006 — Demo preparation

**Task ID/title:** #97 — Demo preparation  
**Date:** 2026-11-16  
**Purpose:** Planning, retrospective review guidance and demo preparation  
**AI tool:** ChatGPT Work  
**Responsible person:** Tudor Mafteuta  
**Related issue/file:** #97; this log

### Complete prompt

> Draft a CareerConnect Sprint 3 demo outline covering recruiter posting management, applicant review, job-seeker analytics, notifications, and AI matching. Include setup requirements, test accounts, expected results, and fallback steps to verify before presenting.

### Relevant AI response

Before presenting, verify the startup instructions, database availability, environment configuration and AI service setup. Prepare synthetic recruiter and job-seeker accounts, an eligible posting and suitable application data. Keep credentials out of the log.

| Step | Account / action | Expected result to verify |
|---|---|---|
| 1 | Recruiter creates or edits a posting | Supported changes persist and appear correctly |
| 2 | Job seeker submits an application | Application references the correct user and posting |
| 3 | Owning recruiter reviews applicants and updates status | Authorized update persists |
| 4 | Intended recipient checks notifications | Relevant event appears for the correct account |
| 5 | Job seeker opens analytics/history | Counts and statuses agree with prepared records |
| 6 | Job seeker requests AI matches | Suggestions or a clear handled error appear |
| 7 | Recruiter archives a posting | Visibility follows the agreed lifecycle rules |

Rehearse the actual controls and routes. Verify fallback screenshots or recordings in advance and label them as previously captured evidence. If a live step fails, explain the observed failure and available evidence. This outline does not establish that the demo was rehearsed or any feature passed.

### AI-suggested content

A proposed demo sequence with setup and fallback guidance.

### Modifications

Organized as a log entry. No implementation changes, executed outcomes or historical work claims were added.

### Validation

Compared with the scope and evidence requirements in issue #97 and the repository AI-log guidance.  No feature tests were run and no completion claim is made.

### Decision

Accepted for inclusion as AI-generated planning/review guidance, as requested by Tudor. Adoption or execution of the suggested actions is not confirmed.

### Reflection

The output provides a sequence for preparing and rehearsing the demo. Tudor's personal assessment of usefulness has not been provided.

---

## Entry AI-S3-007 — Final review

**Task ID/title:** #97 — Final review  
**Date:** 2026-11-16  
**Purpose:** Planning, retrospective review guidance and demo preparation  
**AI tool:** ChatGPT Work  
**Responsible person:** Tudor Mafteuta  
**Related issue/file:** #97; this log

### Complete prompt

> Help me prepare a final review checklist for issue #97 covering integration evidence, board accuracy, acceptance tests, meeting records, contribution logs, AI disclosure, and demo readiness. Flag anything that still needs human verification.

### Relevant AI response

Before final handoff:
- Map each required Sprint 3 feature to its story, owner and acceptance evidence.
- Check that shared data, authorization and status changes agree across features.
- Compare board and milestone states with repository evidence.
- Link each story to acceptance tests and distinguish NOT RUN, PASS and FAIL.
- Verify that meeting records reflect actual attendance, decisions and actions.
- Attribute contributions to the people who performed the work.
- Record actual AI prompts, relevant outputs, modifications and validation.
- Rehearse the demo with synthetic accounts and verified setup instructions.
- Support final report claims with merged changes and executed checks.

Human verification remains necessary for participation, meeting accuracy, adoption of these suggestions, board state, demo rehearsal and missing test evidence. This checklist does not by itself satisfy issue #97 or change its status.

### AI-suggested content

A final handoff checklist identifying outstanding human verification.

### Modifications

Organized as a log entry. No implementation changes, executed outcomes or historical work claims were added.

### Validation

Compared with the scope and evidence requirements in issue #97 and the repository AI-log guidance.  No feature tests were run and no completion claim is made.

### Decision

Accepted for inclusion as AI-generated planning/review guidance, as requested by Tudor. Adoption or execution of the suggested actions is not confirmed.

### Reflection

The output provides a way to identify missing handoff evidence. Tudor's personal assessment of usefulness has not been provided.
