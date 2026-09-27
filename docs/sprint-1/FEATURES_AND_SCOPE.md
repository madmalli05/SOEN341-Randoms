# Sprint 1 Features and Scope

## Product scope

CareerConnect supports job seekers and recruiters throughout job discovery and application tracking.
 The proposed full-product backlog contains 15 mapped stories in [the user-story catalog](USER_STORY_CATALOG.md), including specification-derived, AI-generated, and independently team-generated requirements. 

The source materials identify these product capabilities:

- Registration, authentication, and profile management
- Resume upload and management
- Recruiter job-posting management
- Job search, saved jobs, and application submission
- Application status, history dashboard, and deadline reminders
- At least one generative-AI capability (AI resume feedback is preferred in provisional D-003)
- An original team feature (TEAM-01 is independently documented; selection details remain subject to provisional D-004)

The selected-story mapping is described in [User Story Planning](USER_STORY_PLANNING.md). AI job matching, interview activity, candidate screening, application counts, and interview question generation remain deferred candidates, not implicit scope additions.

## Sprint 1 scope

The planned implementation slice is US-01 through US-04: 
| Source ID | User story | Issue |
|---|---|---|
| US-01 | As a new user, I want to register an account so that I can access CareerConnect. | #1 |
| US-02 | As a registered user, I want to sign in and out so that I can securely access my account. | #2 |
| US-03 | As a job seeker, I want to manage my profile so that recruiters and matching features use current information. | #3 |
| US-04 | As a job seeker, I want to upload and manage resumes so that I can use the appropriate resume for applications. | #4 |

## Out of scope for Sprint 1

- Stories US-05 through US-15
- Production deployment or real employer integrations
- Processing real personal resumes
- Automated employment decisions
- Payments
- Unapproved features or expanded acceptance criteria

## Success conditions

- Two basic features work end to end.
- Their acceptance criteria pass.
- Work is traceable through issues, branches, commits, and pull requests.
- AI contributions are logged and validated.
- Every team member can explain the implementation and decisions.
