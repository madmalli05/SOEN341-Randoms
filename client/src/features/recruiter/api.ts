export type JobStatus = "active" | "closed";
export type WorkplaceType = "Remote" | "Hybrid" | "On-site";
export const APPLICATION_STATUSES = ["Applied", "Under Review", "Interview", "Offered", "Rejected"] as const;
export type ApplicationStatus = typeof APPLICATION_STATUSES[number];
export type StatusHistoryEntry = { status: ApplicationStatus; changedAt: string; changedBy: string | null };
export type JobPosting = {
  id: string;
  title: string;
  companyName: string;
  description: string;
  location: string;
  category: string;
  workplaceType: WorkplaceType;
  status: JobStatus;
  /** Last day to apply (YYYY-MM-DD, Montreal time); absent on postings created before Sprint 3. */
  deadline?: string;
  /** False when the posting is closed or its deadline has passed. */
  acceptingApplications: boolean;
  /** Applicants per current status (#94). */
  statusCounts?: Record<ApplicationStatus, number>;
  createdAt: string;
  updatedAt: string;
  applicantCount: number;
};

export type Applicant = {
  id: string;
  candidate: { fullName: string; location?: string };
  resume: { id: string; versionId: string; originalName: string };
  coverLetter?: string;
  status: ApplicationStatus;
  submittedAt: string;
  history: StatusHistoryEntry[];
};

/** #94 applicant filters; dates are Montreal calendar days (YYYY-MM-DD), inclusive. */
export type ApplicantFilters = { status: ApplicationStatus | ""; from: string; to: string };
export const noApplicantFilters: ApplicantFilters = { status: "", from: "", to: "" };

export const resumeContentUrl = (resume: Applicant["resume"]) =>
  `/api/resumes/${encodeURIComponent(resume.id)}/versions/${encodeURIComponent(resume.versionId)}/content`;

export type JobInput = Omit<JobPosting, "id" | "companyName" | "status" | "deadline" | "acceptingApplications" | "createdAt" | "updatedAt" | "applicantCount"> & { deadline: string };

/** Formats a YYYY-MM-DD deadline as a readable date without shifting it through the viewer's time zone. */
export const formatDeadline = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString(undefined, { timeZone: "UTC", dateStyle: "medium" });

const parse = async <T,>(response: Response): Promise<T> => {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? "Request failed.");
  return body as T;
};

/** Sprint 4: the recruiter's own profile. `companyName` comes from the account and is read-only. */
export type RecruiterProfileData = { fullName: string; headline: string; location: string; companyName: string | null };
export type RecruiterProfileInput = Pick<RecruiterProfileData, "fullName" | "headline" | "location">;

/** A 400 from PUT /api/recruiter/profile; `details` holds the server's validation messages. */
export class ProfileValidationError extends Error {
  constructor(message: string, readonly details: string[]) {
    super(message);
  }
}

export const recruiterApi = {
  getProfile: () => fetch("/api/recruiter/profile").then(response => parse<RecruiterProfileData>(response)),
  // Only the three editable fields are ever sent; the server rejects `companyName`.
  updateProfile: async (profile: RecruiterProfileInput) => {
    const response = await fetch("/api/recruiter/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: profile.fullName, headline: profile.headline, location: profile.location })
    });
    if (response.status === 400) {
      const body = await response.json().catch(() => ({}));
      throw new ProfileValidationError(body.error ?? "Please correct the profile fields.", Array.isArray(body.details) ? body.details.map(String) : []);
    }
    return parse<RecruiterProfileData>(response);
  },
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
  listApplicants: (jobId: string, filters: ApplicantFilters = noApplicantFilters) => {
    const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();
    return fetch(`/api/recruiter/jobs/${encodeURIComponent(jobId)}/applications${query ? `?${query}` : ""}`)
      .then(response => parse<Applicant[]>(response));
  },
  updateApplicationStatus: (id: string, status: ApplicationStatus) =>
    fetch(`/api/applications/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    }).then(response => parse<{ status: ApplicationStatus; history: StatusHistoryEntry[] }>(response))
};
