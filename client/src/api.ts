export type Profile = {
  fullName: string;
  headline: string;
  location: string;
  skills: string[];
  updatedAt: string;
};

export type ResumeRecord = {
  id: string;
  currentVersionId: string;
  originalName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
  versions: Array<{ id: string; originalName: string; mimeType: string; size: number; uploadedAt: string }>;
};

export type UserRole = "job_seeker" | "recruiter";
export type User = { id: string; fullName: string; email: string; role?: UserRole; companyName?: string };

const parse = async <T,>(response: Response): Promise<T> => {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? "Request failed.");
  return body as T;
};

export const api = {
  me: async (): Promise<User | null> => {
    const response = await fetch("/api/auth/me");
    if (response.status === 401) return null;
    return parse<User>(response);
  },
  authenticate: (mode: "login" | "register", data: { fullName: string; email: string; password: string; role?: UserRole; companyName?: string }) =>
    fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(response => parse<User>(response)),
  logout: async () => {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok) throw new Error("Could not log out.");
  },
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
  replaceResume: (id: string, file: File) => {
    const form = new FormData();
    form.append("resume", file);
    return fetch(`/api/resumes/${encodeURIComponent(id)}/versions`, { method: "POST", body: form }).then((response) =>
      parse<ResumeRecord>(response)
    );
  },
  resumeContentUrl: (id: string, versionId: string) =>
    `/api/resumes/${encodeURIComponent(id)}/versions/${encodeURIComponent(versionId)}/content`,
  deleteResume: async (id: string) => {
    const response = await fetch(`/api/resumes/${id}`, { method: "DELETE" });
    if (!response.ok) throw new Error("Could not remove the resume.");
  }
};
