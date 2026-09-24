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