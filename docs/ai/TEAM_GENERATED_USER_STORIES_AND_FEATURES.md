# Team-Generated User Stories and Features

This section is deliberately reserved for the human team's independent brainstorming session.

## Integrity rule

Do not ask an AI assistant to populate, rewrite, or expand the ideas in this file before the team has created them. AI-generated and team-generated content must never be mixed or presented as having the same source.

## Brainstorming meeting

**Date:** 2026-09-23  
**Attendees:** Asynchronous team contributions  
**Facilitator:** Maliheh Sharafi  
**Minutes:** 
- Reviewed project requirements.
- Reviewed AI user stories drafted by Ahmad Malli.
- Drafted and refined additional user stories.
- Proposed the project tech stack and team roles.
- Preparing GitHub issues, priorities, and estimates.

## Original team ideas

### TEAM-01: AI Resume Skill Gap Analysis

**User story:** As a job seeker, I want to see the skill gap between my resume and a job posting so that I can understand what qualifications I am missing.

**Why it was not already covered:** Existing AI story (AI-08,AI-09) provide job recommendations and resume feedback but do not compare a resume directly against a specific job posting.

**How it improves CareerConnect:** It provides personalized recommendations for improving suitability for a target role.

**User need addressed:** Applicants need to understand why they may not meet job requirements.

**Proposed acceptance criteria:**

- Users can select a resume and a job posting for analysis.
- The system identifies skills that match the job requirements.
- The system identifies missing or weakly represented skills.
- Results are clearly labeled as AI-generated.
- Users can review the analysis without modifying their resume.

---

### TEAM-02: AI Candidate Skill Gap Screening

**User story:** As a recruiter, I want AI-assisted candidate screening so that I can identify the most suitable applicants.

**Why it was not already covered:** Existing applicant review story (AI-07) relies on manual evaluation and do not provide automated AI-assisted screening.

**How it improves CareerConnect:** It reduces recruiter workload and helps prioritize candidate reviews.

**User need addressed:** Recruiters need assistance when evaluating a large number of applicants.

**Proposed acceptance criteria:**

- The system compares applicant resumes against job requirements.
- The system generates a match score for each applicant.
- Applicants with significant skill gaps are flagged.
- Screening results are clearly identified as AI-generated recommendations.

---

### TEAM-03: Application Count Visibility

**User story:** As a user, I want to see how many people have applied to a job posting so that I can better assess the popularity and competitiveness of the position.

**Why it was not already covered:** Existing stories support job postings, applications, and applicant review, but do not provide visibility into the number of applications received by a posting.

**How it improves CareerConnect:** It provides useful insights to both recruiters and job seekers about interest in a position.

**User need addressed:** Recruiters need to monitor application volume, while job seekers need information about job competitiveness.

**Proposed acceptance criteria:**

- Recruiters can view the total number of applications for each job posting.
- Job seekers can view the total number of applications submitted for a job posting.
- The application count updates when new applications are submitted.
- Application counts are displayed on job posting pages and recruiter dashboards.
- The count only includes valid submitted applications.

---

### TEAM-04: Company Profile Pages

**User story:** As a job seeker, I want to view company profiles so that I can learn more about employers before applying.

**Why it was not already covered:** Existing stories focus on job postings and applications but do not provide detailed employer information.

**How it improves CareerConnect:** It helps applicants make more informed decisions about potential employers.

**User need addressed:** Job seekers need additional context about companies before applying.

**Proposed acceptance criteria:**

- Recruiters can create and manage company profiles.
- Company profiles can include a description, location, website, and company logo.
- Job seekers can access company profiles from job postings.
- Company information is displayed separately from job details.

---

### TEAM-05: AI Interview Question Generator

**User story:** As a job seeker, I want AI-generated interview questions based on a job posting so that I can prepare for interviews more effectively.

**Why it was not already covered:** Existing AI stories focus on job matching and resume feedback but do not help users prepare for interviews.

**How it improves CareerConnect:** It extends AI support beyond applications and helps users improve interview readiness.

**User need addressed:** Applicants need assistance preparing for interviews related to specific roles.

**Proposed acceptance criteria:**

- Users can select a job posting for interview preparation.
- The system generates interview questions related to the job description.
- Generated questions are clearly identified as AI-generated.
- Users can generate additional questions for more practice.
- Users can review questions without submitting an application.

---

## Team Review of AI-Generated Stories

| AI story | Decision | Reason | Team modification |
|-----------|----------|----------|-------------------|
| AI-01 | Accept | Required system feature and acceptance criteria are clear. | No changes required. |
| AI-02 | Accept | Supports the Saved Jobs and Favourites feature. | No changes required. |
| AI-03 | Modify | Core functionality required by the system. | Add validation to prevent duplicate applications and applications after the job posting deadline. |
| AI-04 | Accept | Directly supports application status tracking requirements. | No changes required. |
| AI-05 | Accept | Supports the application history dashboard requirement. | No changes required. |
| AI-06  | Modify | Notification generation and delivery are not explicitly defined. | Expand acceptance criteria to include automatic reminder generation and notification display. |
| AI-07 | Accept | Necessary functionality for recruiters managing applicants. | No changes required. |
| AI-08 | Deferred | AI functionality is valuable, but the final backlog already includes AI Resume Feedback and AI Resume Skill Gap Analysis. | Move to stretch goals. |
| AI-09 | Modify | Valuable Generative AI feature that helps users improve resumes. | Add option to save, export, or revisit feedback results. |
| AI-10 | Deferred | Useful enhancement but not part of the mandatory system requirements. | Move to stretch goals. |
