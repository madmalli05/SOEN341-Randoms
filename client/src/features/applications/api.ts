export const APPLICATION_STATUSES = ["Applied", "Under Review", "Interview", "Offered", "Rejected"] as const;
export type ApplicationStatus = typeof APPLICATION_STATUSES[number];

export type Application = {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  candidateName: string;
  resume: { resumeId: string; versionId: string; originalName: string; mimeType: string; size: number; uploadedAt: string };
  coverLetter?: string;
  status: ApplicationStatus;
  submittedAt: string;
  history: Array<{ status: ApplicationStatus; changedAt: string; changedBy: string }>;
};

export type OpenJob = { id: string; title: string; companyName: string; location: string };

export type SubmitResult = { id: string; status: ApplicationStatus; submittedAt: string; confirmation: string };

const parse = async <T,>(response: Response): Promise<T> => {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? "Request failed.");
  return body as T;
};

export const applicationsApi = {
  list: () => fetch("/api/applications").then((response) => parse<Application[]>(response)),
  // Active postings from the shared jobs API (GET /api/jobs).
  openJobs: () => fetch("/api/jobs?limit=100").then((response) => parse<{ jobs: OpenJob[] }>(response)).then((body) => body.jobs),
  submit: (jobId: string, body: { resumeId: string; resumeVersionId: string; coverLetter?: string }) =>
    fetch(`/api/jobs/${encodeURIComponent(jobId)}/applications`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then((response) => parse<SubmitResult>(response))
};
