// Sprint 3 #93: in-app notifications client.
export type NotificationType = "application_received" | "status_changed" | "interview_invited" | "deadline_reminder";
export type Notice = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  applicationId?: string;
  jobId?: string;
  createdAt: string;
  read: boolean;
};
export type NoticeList = { notifications: Notice[]; unreadCount: number };
export type Preferences = { deadlineReminders: boolean };
export type Reminder = { enabled: boolean; deadline: string | null };
/** Workspace pages a notification can open. */
export type NoticeTarget = "applications" | "jobs" | "recruiter";

export const targetFor = (notice: Notice): NoticeTarget =>
  notice.type === "application_received" ? "recruiter" : notice.type === "deadline_reminder" ? "jobs" : "applications";

const send = async <T,>(url: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(url, init);
  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? "Could not update notifications. Please try again.");
  return body as T;
};
const json = (method: string, body: unknown): RequestInit => ({ method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

export const notificationsApi = {
  list: (filter: "all" | "unread") => send<NoticeList>(`/api/notifications?filter=${filter}`),
  unreadCount: async () => (await send<{ unreadCount: number }>("/api/notifications/unread-count")).unreadCount,
  setRead: (id: string, read: boolean) => send<void>(`/api/notifications/${encodeURIComponent(id)}`, json("PATCH", { read })),
  markAllRead: () => send<void>("/api/notifications/read-all", { method: "POST" }),
  dismiss: (id: string) => send<void>(`/api/notifications/${encodeURIComponent(id)}`, { method: "DELETE" }),
  preferences: () => send<Preferences>("/api/notifications/preferences"),
  updatePreferences: (preferences: Preferences) => send<Preferences>("/api/notifications/preferences", json("PUT", preferences)),
  reminder: (jobId: string) => send<Reminder>(`/api/jobs/${encodeURIComponent(jobId)}/reminder`),
  setReminder: (jobId: string, enabled: boolean) => enabled
    ? send<Reminder>(`/api/jobs/${encodeURIComponent(jobId)}/reminder`, { method: "PUT" })
    : send<void>(`/api/jobs/${encodeURIComponent(jobId)}/reminder`, { method: "DELETE" })
};
