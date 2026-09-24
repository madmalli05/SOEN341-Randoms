export type Profile = {
  fullName: string;
  headline: string;
  location: string;
  skills: string[];
  updatedAt: string;
};

export type ResumeRecord = {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
};

const parse = async <T,>(response: Response): Promise<T> => {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? "Request failed.");
  return body as T;
};

export const api = {
  getProfile: () => fetch("/api/profile").then((response) => parse<Profile>(response)),
  updateProfile: (profile: Omit<Profile, "updatedAt">) =>
    fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile)
    }).then((response) => parse<Profile>(response)),
  listResumes: () => fetch("/api/resumes").then((response) => parse<ResumeRecord[]>(response)),
  uploadResume: (file: File) => {
    const form = new FormData();
    form.append("resume", file);
    return fetch("/api/resumes", { method: "POST", body: form }).then((response) =>
      parse<ResumeRecord>(response)
    );
  },
  deleteResume: async (id: string) => {
    const response = await fetch(`/api/resumes/${id}`, { method: "DELETE" });
    if (!response.ok) throw new Error("Could not remove the resume.");
  }
};
