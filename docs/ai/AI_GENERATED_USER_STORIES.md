# AI-Generated Candidate User Stories

This file preserves AI-generated requirements separately from human team work.

## Exact prompt

```text
You are supporting a SOEN 341 student team building CareerConnect, a web-based job-search and application-tracking platform for job seekers and recruiters. Generate exactly 10 candidate user stories for requirements brainstorming. Each story must use the format "As a [role], I want [goal], so that [benefit]." Give each story an ID from AI-01 to AI-10 and three concise, testable acceptance criteria. Cover both primary user types and include useful workflow and AI-assisted capabilities. Do not describe any story as team-generated, do not make technology choices, and identify assumptions that require team approval.
```

## Relevant AI response

### AI-01: Search and filter jobs

As a job seeker, I want to search and filter job postings so that I can quickly find relevant opportunities.

Acceptance criteria:

- Keyword search checks job title and description.
- Filters can include location and employment type.
- The system clearly indicates when no posting matches.

### AI-02: Save jobs

As a job seeker, I want to save interesting postings so that I can review them later.

Acceptance criteria:

- A signed-in user can save an available posting.
- Saved postings appear in a dedicated list.
- A user can remove a posting from the saved list.

### AI-03: Submit an application

As a job seeker, I want to apply to a posting with a selected resume so that the recruiter can consider my application.

Acceptance criteria:

- The user selects one of their uploaded resumes.
- The system prevents an incomplete application submission.
- A successful submission appears in the user's application history.

### AI-04: Track application status

As a job seeker, I want to see each application's status so that I understand my progress.

Acceptance criteria:

- Supported statuses include Applied, Interview, Offered, and Rejected.
- Each application displays its current status.
- A status change records when it occurred.

### AI-05: View an application dashboard

As a job seeker, I want a dashboard summarizing my applications so that I can understand my job-search activity.

Acceptance criteria:

- The dashboard shows applications grouped by status.
- The user can open an application from the dashboard.
- Counts match the underlying application records.

### AI-06: Receive deadline reminders

As a job seeker, I want reminders about application deadlines so that I do not miss opportunities.

Acceptance criteria:

- A reminder references a specific posting and deadline.
- Users can view pending reminders.
- Expired deadlines are visually distinguished.

### AI-07: Review applicants

As a recruiter, I want to review applicants for my postings so that I can evaluate candidates.

Acceptance criteria:

- Recruiters can view applicants only for postings they manage.
- Each applicant entry links to the submitted application information.
- The recruiter can update the application's supported status.

### AI-08: Receive job-matching suggestions

As a job seeker, I want AI-assisted job-matching suggestions so that I can identify postings relevant to my profile.

Acceptance criteria:

- Suggestions use user-approved profile or resume information.
- The interface identifies suggestions as AI-generated.
- The user can dismiss a suggestion.

### AI-09: Receive resume feedback

As a job seeker, I want AI-assisted resume feedback so that I can identify possible improvements before applying.

Acceptance criteria:

- The user explicitly requests analysis for a selected resume.
- Feedback is presented as suggestions rather than guaranteed outcomes.
- The user can keep the original resume unchanged.

### AI-10: Record interview activity

As a job seeker, I want to record interview dates and notes so that I can prepare and follow up.

Acceptance criteria:

- An interview entry belongs to an existing application.
- The user can record a date and private notes.
- The user can edit or remove their interview entry.

## Assumptions requiring team approval

- Exact filter fields
- Notification channel and timing
- Recruiter permissions
- Privacy and retention rules for resume data
- AI provider, consent flow, and explainability
- Whether interview notes become the original team feature

These stories remain AI-generated candidates until the team validates, modifies, accepts, or rejects them in documented meeting minutes.
