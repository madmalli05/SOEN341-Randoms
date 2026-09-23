# Sprint 1 AI Usage Log

**Team member:** Maliheh Sharafi  
**Sprint:** 1  
**Project:** CareerConnect

# Entry AI-001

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

## Entry AI-002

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