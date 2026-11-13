// US-13: client for AI-assisted resume feedback.
export type Redactions = { emails: number; phones: number; links: number; postalCodes: number; addresses: number; names: number };
export type FeedbackPreview = { text: string; removed: Redactions; truncated: boolean; digest: string; provider: string };
export type FeedbackSection = "Summary" | "Experience" | "Education" | "Skills" | "Projects" | "Formatting" | "Other";
export type ResumeFeedback = {
  strengths: Array<{ point: string; evidence: string }>;
  improvements: Array<{ section: FeedbackSection; issue: string; suggestion: string; evidence: string }>;
  aiGenerated: true;
  model: string;
  generatedAt: string;
  notice: string;
};

const parse = async <T,>(response: Response): Promise<T> => {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? "Request failed.");
  return body as T;
};

const base = (resumeId: string, versionId: string) =>
  `/api/resumes/${encodeURIComponent(resumeId)}/versions/${encodeURIComponent(versionId)}`;

export const feedbackApi = {
  preview: (resumeId: string, versionId: string) =>
    fetch(`${base(resumeId, versionId)}/ai-preview`).then(response => parse<FeedbackPreview>(response)),
  request: (resumeId: string, versionId: string, digest: string, targetRole: string) =>
    fetch(`${base(resumeId, versionId)}/ai-feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ consent: true, digest, ...(targetRole.trim() ? { targetRole: targetRole.trim() } : {}) })
    }).then(response => parse<ResumeFeedback>(response))
};

const LABELS: Array<[keyof Redactions, string, string]> = [
  ["names", "name", "names"], ["emails", "email", "emails"], ["phones", "phone number", "phone numbers"],
  ["links", "link", "links"], ["addresses", "street address", "street addresses"], ["postalCodes", "postal code", "postal codes"]
];

/** "2 names, 1 email and 1 phone number", or "" when nothing was removed. */
export const describeRedactions = (removed: Redactions) => {
  const parts = LABELS.filter(([key]) => removed[key] > 0).map(([key, one, many]) => `${removed[key]} ${removed[key] === 1 ? one : many}`);
  return parts.length <= 1 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
};
