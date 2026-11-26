export type Job = {
  id: string; title: string; companyName: string; location: string; category: string;
  description: string; status: "active" | "closed"; createdAt: string; updatedAt: string;
  workplaceType?: string;
  /** Last day to apply (YYYY-MM-DD, Montreal time), when the posting has one. */
  deadline?: string;
};

export const formatDeadline = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString(undefined, { timeZone: "UTC", dateStyle: "medium" });
export type Filters = { keyword: string; location: string; category: string };
export type JobResults = { jobs: Job[]; pagination: { page: number; limit: number; total: number; totalPages: number } };
export type MatchSuggestions = {
  matches: Array<{ skill: string; requirement: string; evidence: string }>;
  gaps: Array<{ requirement: string }>;
  limitations: string[];
  notice: string;
};
/** What the server will send for one resume version, shown to the user before consent (Sprint 4). */
export type MatchPreview = {
  payload: { job: { title: string; category: string; description: string }; profile: { skills: string[] }; resume: { text: string } };
  digest: string;
  removed: Record<string, number>;
  truncated: boolean;
  resumeId: string;
  versionId: string;
};
async function read<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "Could not load jobs. Please try again.");
  return body as T;
}
export const jobsApi = {
  list(filters: Filters, page: number, signal: AbortSignal) {
    const query = new URLSearchParams({ page: String(page), limit: "20" });
    for (const [key, value] of Object.entries(filters)) if (value.trim()) query.set(key, value.trim());
    return read<JobResults>(`/api/jobs?${query}`, signal);
  },
  detail: (id: string, signal: AbortSignal) => read<Job>(`/api/jobs/${encodeURIComponent(id)}`, signal),
  async matchPreview(jobId: string, resumeId: string, versionId: string): Promise<Omit<MatchPreview, "resumeId" | "versionId">> {
    const query = new URLSearchParams({ resumeId, versionId });
    const response = await fetch(`/api/jobs/${encodeURIComponent(jobId)}/match-suggestions/preview?${query}`);
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || "Could not prepare the text to send. Try again.");
    return body;
  },
  async matchSuggestions(jobId: string, resumeId: string, versionId: string, digest: string): Promise<MatchSuggestions> {
    const response = await fetch(`/api/jobs/${encodeURIComponent(jobId)}/match-suggestions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resumeId, versionId, consent: true, digest })
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || "Could not generate suggestions. Try again.");
    return body as MatchSuggestions;
  }
};
