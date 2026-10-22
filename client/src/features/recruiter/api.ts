export type JobStatus = "active" | "closed";
export type WorkplaceType = "Remote" | "Hybrid" | "On-site";
export type JobPosting = {
  id: string;
  title: string;
  companyName: string;
  description: string;
  location: string;
  category: string;
  workplaceType: WorkplaceType;
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
  applicantCount: number;
};

export type Applicant = {
  id: string;
  candidate: { fullName: string; location?: string };
  resume: { id: string; versionId: string; originalName: string };
  status: "Applied" | "Under Review" | "Interview" | "Offered" | "Rejected";
  submittedAt: string;
};

export const resumeContentUrl = (resume: Applicant["resume"]) =>
  `/api/resumes/${encodeURIComponent(resume.id)}/versions/${encodeURIComponent(resume.versionId)}/content`;

export type JobInput = Omit<JobPosting, "id" | "companyName" | "status" | "createdAt" | "updatedAt" | "applicantCount">;

const parse = async <T,>(response: Response): Promise<T> => {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? "Request failed.");
  return body as T;
};

export const recruiterApi = {
  listJobs: () => fetch("/api/recruiter/jobs").then(response => parse<JobPosting[]>(response)),
  createJob: (job: JobInput) => fetch("/api/recruiter/jobs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(job)
  }).then(response => parse<JobPosting>(response)),
  updateJob: (id: string, update: Partial<JobInput> | { status: JobStatus }) =>
    fetch(`/api/recruiter/jobs/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(update)
    }).then(response => parse<JobPosting>(response)),
  deleteJob: (id: string) =>
    fetch(`/api/recruiter/jobs/${encodeURIComponent(id)}`, { method: "DELETE" }).then(response => parse<void>(response)),
  listApplicants: (jobId: string) =>
    fetch(`/api/recruiter/jobs/${encodeURIComponent(jobId)}/applications`).then(response => parse<Applicant[]>(response))
};
