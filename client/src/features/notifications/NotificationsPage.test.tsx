import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { NotificationsPage } from "./NotificationsPage";
import type { Notice } from "./api";

// Sprint 3 #93 UI, with a mocked API (synthetic data only).
const interview: Notice = { id: "n1", type: "interview_invited", title: "Interview invitation", body: "Example Labs would like to interview you for QA Intern.", applicationId: "a1", jobId: "j1", createdAt: "2026-11-13T15:00:00.000Z", read: false };
const update: Notice = { id: "n2", type: "status_changed", title: "Application status updated", body: "Your application for QA Intern at Example Labs is now Under Review.", applicationId: "a1", jobId: "j1", createdAt: "2026-11-12T15:00:00.000Z", read: true };
const reminder: Notice = { id: "n3", type: "deadline_reminder", title: "Application deadline tomorrow", body: "Backend Developer closes soon.", jobId: "j2", createdAt: "2026-11-11T15:00:00.000Z", read: false };

let state: { notices: Notice[]; deadlineReminders: boolean };
let calls: Array<{ url: string; method: string; body?: unknown }>;
let failNextList = false;

const reply = (body: unknown, status = 200) => Promise.resolve({ ok: status < 300, status, json: async () => body } as Response);

beforeEach(() => {
  state = { notices: [interview, update, reminder], deadlineReminders: true };
  calls = [];
  failNextList = false;
  global.fetch = jest.fn((url: string, init?: RequestInit) => {
    const method = init?.method ?? "GET";
    calls.push({ url, method, body: init?.body ? JSON.parse(String(init.body)) : undefined });
    if (url.startsWith("/api/notifications?filter=")) {
      if (failNextList) { failNextList = false; return reply({ error: "Could not load notifications." }, 500); }
      const unreadOnly = url.endsWith("unread");
      const visible = state.notices.filter(item => !unreadOnly || !item.read);
      return reply({ notifications: visible, unreadCount: state.notices.filter(item => !item.read).length });
    }
    if (url === "/api/notifications/preferences") {
      if (method === "PUT") state.deadlineReminders = (JSON.parse(String(init!.body)) as { deadlineReminders: boolean }).deadlineReminders;
      return reply({ deadlineReminders: state.deadlineReminders });
    }
    if (url === "/api/notifications/read-all") { state.notices = state.notices.map(item => ({ ...item, read: true })); return reply(undefined, 204); }
    const match = /^\/api\/notifications\/(\w+)$/.exec(url);
    if (match && method === "PATCH") {
      const { read } = JSON.parse(String(init!.body)) as { read: boolean };
      state.notices = state.notices.map(item => item.id === match[1] ? { ...item, read } : item);
      return reply(undefined, 204);
    }
    if (match && method === "DELETE") { state.notices = state.notices.filter(item => item.id !== match[1]); return reply(undefined, 204); }
    throw new Error(`Unexpected ${method} ${url}`);
  }) as jest.Mock;
});

it("lists notifications newest first with unread state and reports the unread count", async () => {
  const onUnreadChange = jest.fn();
  render(<NotificationsPage role="job_seeker" onUnreadChange={onUnreadChange} />);
  const list = within(await screen.findByRole("list"));
  expect(list.getAllByRole("article").map(item => item.getAttribute("aria-label"))).toEqual([
    "Unread: Interview invitation", "Application status updated", "Unread: Application deadline tomorrow"
  ]);
  expect(screen.getByRole("button", { name: "Unread (2)" })).toBeInTheDocument();
  await waitFor(() => expect(onUnreadChange).toHaveBeenLastCalledWith(2));
});

it("filters unread, marks read and unread, marks all read and dismisses", async () => {
  render(<NotificationsPage role="job_seeker" />);
  await screen.findByRole("list");
  fireEvent.click(screen.getByRole("button", { name: "Unread (2)" }));
  await waitFor(() => expect(calls.at(-1)?.url).toBe("/api/notifications?filter=unread"));
  const unreadItem = await screen.findByRole("article", { name: "Unread: Interview invitation" });
  expect(screen.queryByText("Application status updated")).not.toBeInTheDocument();

  fireEvent.click(within(unreadItem).getByRole("button", { name: "Mark read" }));
  await waitFor(() => expect(screen.queryByText("Interview invitation")).not.toBeInTheDocument());
  expect(calls).toContainEqual({ url: "/api/notifications/n1", method: "PATCH", body: { read: true } });

  fireEvent.click(screen.getByRole("button", { name: "All" }));
  fireEvent.click(within(await screen.findByRole("article", { name: "Interview invitation" })).getByRole("button", { name: "Mark unread" }));
  expect(await screen.findByRole("article", { name: "Unread: Interview invitation" })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Mark all read" }));
  expect(await screen.findByRole("button", { name: "Unread (0)" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Mark all read" })).toBeDisabled();

  fireEvent.click(screen.getByRole("button", { name: "Dismiss Application deadline tomorrow" }));
  await waitFor(() => expect(screen.queryByText("Application deadline tomorrow")).not.toBeInTheDocument());
});

it("opens the related page and marks the notification read", async () => {
  const onNavigate = jest.fn();
  render(<NotificationsPage role="job_seeker" onNavigate={onNavigate} />);
  fireEvent.click(within(await screen.findByRole("article", { name: "Unread: Interview invitation" })).getByRole("button", { name: "Open my applications" }));
  await waitFor(() => expect(onNavigate).toHaveBeenCalledWith("applications"));
  expect(calls).toContainEqual({ url: "/api/notifications/n1", method: "PATCH", body: { read: true } });
  fireEvent.click(within(screen.getByRole("article", { name: "Unread: Application deadline tomorrow" })).getByRole("button", { name: "Open jobs" }));
  await waitFor(() => expect(onNavigate).toHaveBeenLastCalledWith("jobs"));
});

it("lets job seekers turn deadline reminders off; recruiters do not see that preference", async () => {
  const { unmount } = render(<NotificationsPage role="job_seeker" />);
  const toggle = await screen.findByLabelText(/Deadline reminders for jobs/);
  expect(toggle).toBeChecked();
  fireEvent.click(toggle);
  await waitFor(() => expect(screen.getByLabelText(/Deadline reminders for jobs/)).not.toBeChecked());
  expect(calls).toContainEqual({ url: "/api/notifications/preferences", method: "PUT", body: { deadlineReminders: false } });
  unmount();

  state.notices = [{ ...interview, id: "r1", type: "application_received", title: "New application", body: "Ada applied to QA Intern." }];
  render(<NotificationsPage role="recruiter" onNavigate={jest.fn()} />);
  expect(await screen.findByRole("button", { name: "Open recruiter dashboard" })).toBeInTheDocument();
  expect(screen.queryByLabelText(/Deadline reminders/)).not.toBeInTheDocument();
});

it("shows empty, error and retry states", async () => {
  state.notices = [];
  failNextList = true;
  render(<NotificationsPage role="job_seeker" />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not load notifications.");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByText(/You're all caught up/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Unread (0)" }));
  expect(await screen.findByText("No unread notifications.")).toBeInTheDocument();
});
