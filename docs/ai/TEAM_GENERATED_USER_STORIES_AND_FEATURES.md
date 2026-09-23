# Team-Generated User Stories and Features

This section is deliberately reserved for the human team's independent brainstorming session.

## Integrity rule

Do not ask an AI assistant to populate, rewrite, or expand the ideas in this file before the team has created them. AI-generated and team-generated content must never be mixed or presented as having the same source.

## Brainstorming meeting

**Date:** TBD  
**Attendees:** TBD  
**Facilitator:** TBD  
**Minutes:** TBD

## Original team ideas

### TEAM-01: Recruiter Account Registration

**User story:** As a recruiter, I want to create a recruiter account so that I can post and manage job postings.

**Why it was not already covered:** The original registration story does not distinguish between recruiter and job seeker accounts.

**How it improves CareerConnect:** It enables recruiter-specific permissions and functionality.

**User need addressed:** Recruiters need access to job posting and applicant management features.

**Proposed acceptance criteria:**

- Users can register as a recruiter.
- Recruiter accounts are assigned recruiter permissions.
- Recruiters can access job posting management features.
- Non-recruiter users cannot access recruiter-only features.

---

### TEAM-02: Job Seeker Account Registration

**User story:** As a job seeker, I want to create a job seeker account so that I can search and apply for jobs.

**Why it was not already covered:** The existing registration story does not explicitly support multiple account types.

**How it improves CareerConnect:** It allows the system to provide job-seeker-specific functionality and permissions.

**User need addressed:** Job seekers need access to resumes, applications, and job search features.

**Proposed acceptance criteria:**

- Users can register as a job seeker.
- Job seeker accounts are assigned job seeker permissions.
- Job seekers can access profile and resume management features.
- Job seekers cannot access recruiter-only features.

---

### TEAM-03: AI Resume Skill Gap Analysis

**User story:** As a job seeker, I want to see the skill gap between my resume and a job posting so that I can understand what qualifications I am missing.

**Why it was not already covered:** Existing AI stories provide job recommendations and resume feedback but do not compare a resume directly against a specific job posting.

**How it improves CareerConnect:** It provides personalized recommendations for improving suitability for a target role.

**User need addressed:** Applicants need to understand why they may not meet job requirements.

**Proposed acceptance criteria:**

- Users can select a resume and a job posting for analysis.
- The system identifies skills that match the job requirements.
- The system identifies missing or weakly represented skills.
- Results are clearly labeled as AI-generated.
- Users can review the analysis without modifying their resume.

---

### TEAM-04: AI Candidate Skill Gap Screening

**User story:** As a recruiter, I want the system to identify candidates with significant skill gaps so that I can focus on applicants who more closely match the job requirements.

**Why it was not already covered:** Existing applicant review stories rely on manual evaluation and do not provide automated AI-assisted screening.

**How it improves CareerConnect:** It reduces recruiter workload and helps prioritize candidate reviews.

**User need addressed:** Recruiters need assistance when evaluating a large number of applicants.

**Proposed acceptance criteria:**

- The system compares applicant resumes against job requirements.
- The system generates a match score for each applicant.
- Applicants with significant skill gaps are flagged.
- Screening results are clearly identified as AI-generated recommendations.

### TEAM-05: Application Count Visibility

**User story:** As a recruiter, I want to see how many people have applied to my job posting so that I can measure interest in the position and manage applications more effectively.

**Why it was not already covered:** Existing user stories support job postings and application tracking but do not provide recruiters with a summary of applicant volume for individual job postings.

**How it improves CareerConnect:** It gives recruiters quick insights into the popularity of their job postings without having to manually count applications.

**User need addressed:** Recruiters need an easy way to monitor application activity and identify jobs that may require more or less attention.

**Proposed acceptance criteria:**

- Recruiters can view the total number of applications for each job posting.
- The application count updates when new applications are submitted.
- Application counts are displayed on the recruiter's job management dashboard.
- Users can view the count without opening individual applications.
- The count only includes valid submitted applications.

---

## Team review of AI-generated stories

| AI story | Accept, modify, or reject | Reason | Team modification |
|-----------|-------------------------|----------|-------------------|
| AI-01 Search and filter jobs | Accept | Required system feature and acceptance criteria are clear. | No changes required. |
| AI-02 Save jobs | Accept | Supports the Saved Jobs and Favourites feature. | No changes required. |
| AI-03 Submit an application | Modify | Core functionality required by the system. | Add validation to prevent duplicate applications and applications after the job posting deadline.|
| AI-04 Track application status | Accept | Directly supports application status tracking requirements. | No changes required. |
| AI-05 View an application dashboard | Accept | Supports the application history dashboard requirement. | No changes required. |
| AI-06 Receive deadline reminders | Modify | Does not explicitly mention automatic notification generation. | Expand on the acceptance criteria. |
| AI-07 Review applicants | Accept | Necessary functionality for recruiters managing applicants. | No changes required. |
| AI-08 Receive job-matching suggestions | Accept | Satisfies the required Generative AI functionality. | Add a match score or explanation for each recommendation. |
| AI-09 Receive resume feedback | Accept | Valuable Generative AI feature that helps users improve resumes. | Add option to save or export feedback results.|
| AI-10 Record interview activity | Modify | Useful enhancement but not part of the mandatory system requirements. | Mark as a lower-priority or optional feature. |
