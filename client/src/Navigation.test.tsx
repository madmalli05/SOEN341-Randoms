import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App, { FeaturePages } from "./App";
import { api, type UserRole } from "./api";
import { notificationsApi } from "./features/notifications/api";
jest.mock("./api");
jest.mock("./features/notifications/api", () => ({ notificationsApi: { unreadCount: jest.fn() } }));
const mocked = jest.mocked(api);
const candidate = { id: "alice", fullName: "Alice Tester", email: "alice@example.com" };
const pages: FeaturePages = {
  jobs: () => <h1>Delivered jobs page</h1>,
  analytics: () => <h1>Delivered analytics page</h1>,
  applications: () => <h1>Delivered applications page</h1>,
  recruiter: ({ role, companyName }: { role: UserRole; companyName?: string }) =>
    <h1>Delivered recruiter page: {role} at {companyName}</h1>,
  notifications: ({ role, onNavigate }) => <>
    <h1>Delivered notifications page: {role}</h1>
    <button type="button" onClick={() => onNavigate?.(role === "recruiter" ? "recruiter" : "applications")}>Open related page</button>
  </>
};
beforeEach(() => {
  jest.resetAllMocks();
  mocked.me.mockResolvedValue(candidate);
  mocked.getProfile.mockResolvedValue({ fullName: candidate.fullName, headline: "Student", location: "Montreal", skills: [], updatedAt: "2026-10-22" });
  mocked.listResumes.mockResolvedValue([]);
  jest.mocked(notificationsApi.unreadCount).mockResolvedValue(0);
});

it("mounts supplied candidate pages and hides recruiter navigation for legacy and job-seeker sessions", async () => {
  render(<App pages={pages} />);
  expect(await screen.findByRole("heading", { name: "Your career profile" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Recruiter dashboard" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Jobs" }));
  expect(screen.getByRole("heading", { name: "Delivered jobs page" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Jobs" })).toHaveAttribute("aria-current", "page");
  fireEvent.click(screen.getByRole("button", { name: "My applications" }));
  expect(screen.getByRole("heading", { name: "Delivered applications page" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Profile & resumes" }));
  expect(await screen.findByDisplayValue(candidate.fullName)).toBeInTheDocument();
});

it("shows a truthful pending state for undelivered pages", async () => {
  mocked.me.mockResolvedValue({ ...candidate, role: "job_seeker" });
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: "Jobs" }));
  expect(screen.getByRole("status")).toHaveTextContent("This section is being prepared");
  expect(screen.queryByRole("button", { name: "Recruiter dashboard" })).not.toBeInTheDocument();
});

it("lands a server-authenticated recruiter on the supplied dashboard without loading candidate APIs", async () => {
  mocked.me.mockResolvedValue({ ...candidate, role: "recruiter", companyName: "Example Labs" });
  render(<App pages={pages} />);
  expect(await screen.findByRole("heading", { name: "Delivered recruiter page: recruiter at Example Labs" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Profile & resumes" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Jobs" })).not.toBeInTheDocument();
  expect(mocked.getProfile).not.toHaveBeenCalled();
  expect(mocked.listResumes).not.toHaveBeenCalled();
});

it("clears the selected workspace across logout and a different account login", async () => {
  mocked.me.mockResolvedValue({ ...candidate, role: "recruiter" });
  mocked.logout.mockResolvedValue(undefined);
  mocked.authenticate.mockResolvedValue({ ...candidate, id: "bob", email: "bob@example.com", role: "job_seeker" });
  render(<App pages={pages} />);
  fireEvent.click(await screen.findByRole("button", { name: "Log out" }));
  fireEvent.change(await screen.findByLabelText("Email"), { target: { value: "bob@example.com" } });
  fireEvent.change(screen.getByLabelText(/Password/), { target: { value: "Demo-password-123" } });
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
  expect(await screen.findByRole("heading", { name: "Your career profile" })).toBeInTheDocument();
  expect(screen.queryByText("Delivered recruiter page")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Profile & resumes" })).toHaveAttribute("aria-current", "page");
});

it("retains the workspace and reports an error when logout fails", async () => {
  mocked.logout.mockRejectedValue(new Error("offline"));
  render(<App pages={pages} />);
  fireEvent.click(await screen.findByRole("button", { name: "Jobs" }));
  fireEvent.click(screen.getByRole("button", { name: "Log out" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Could not log out");
  expect(screen.getByRole("heading", { name: "Delivered jobs page" })).toBeInTheDocument();
});

it("recovers navigation after a delivered page fails to render", async () => {
  const quiet = jest.spyOn(console, "error").mockImplementation(() => {});
  try {
    render(<App pages={{ ...pages, jobs: () => { throw new Error("load failed"); } }} />);
    fireEvent.click(await screen.findByRole("button", { name: "Jobs" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("We could not load this page");
    fireEvent.click(screen.getByRole("button", { name: "My applications" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Delivered applications page" })).toBeInTheDocument());
  } finally { quiet.mockRestore(); }
});

// Sprint 3 #93: notifications navigation for both roles.
it("offers Notifications to job seekers with an unread badge and opens the related page", async () => {
  mocked.me.mockResolvedValue({ ...candidate, role: "job_seeker" });
  jest.mocked(notificationsApi.unreadCount).mockResolvedValue(3);
  render(<App pages={pages} />);
  const button = await screen.findByRole("button", { name: /Notifications.*3 unread/ });
  fireEvent.click(button);
  expect(screen.getByRole("heading", { name: "Delivered notifications page: job_seeker" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Open related page" }));
  expect(screen.getByRole("heading", { name: "Delivered applications page" })).toBeInTheDocument();
});

it("offers Notifications to recruiters without candidate pages and hides the badge at zero", async () => {
  mocked.me.mockResolvedValue({ ...candidate, role: "recruiter", companyName: "Example Labs" });
  render(<App pages={pages} />);
  await screen.findByRole("heading", { name: "Delivered recruiter page: recruiter at Example Labs" });
  await waitFor(() => expect(notificationsApi.unreadCount).toHaveBeenCalled());
  fireEvent.click(screen.getByRole("button", { name: "Notifications" }));
  expect(screen.getByRole("heading", { name: "Delivered notifications page: recruiter" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Jobs" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Open related page" }));
  expect(screen.getByRole("heading", { name: "Delivered recruiter page: recruiter at Example Labs" })).toBeInTheDocument();
});

it("opens candidate analytics and excludes it from recruiter navigation", async () => {
  const view = render(<App pages={pages} />);
  fireEvent.click(await screen.findByRole("button", {name:"Analytics"}));
  expect(screen.getByRole("heading", {name:"Delivered analytics page"})).toBeInTheDocument();
  view.unmount();
  mocked.me.mockResolvedValue({...candidate,role:"recruiter"});
  render(<App pages={pages} />);
  await screen.findByRole("heading", {name:/Delivered recruiter page/});
  expect(screen.queryByRole("button", {name:"Analytics"})).not.toBeInTheDocument();
});

it("gives recruiters a profile page that job seekers do not get", async () => {
  global.fetch = jest.fn(() => Promise.resolve({ ok: true, status: 200, json: async () => ({ fullName: "Rita Recruiter", headline: "Recruiting team", location: "Montreal, QC", companyName: "Example Labs" }) } as Response));
  mocked.me.mockResolvedValue({ ...candidate, role: "recruiter", companyName: "Example Labs" });
  render(<App pages={pages} />);
  fireEvent.click(await screen.findByRole("button", { name: "Recruiter profile" }));
  expect(await screen.findByRole("heading", { name: "Your recruiter profile" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Recruiter profile" })).toHaveAttribute("aria-current", "page");
  expect(await screen.findByLabelText("Full name")).toHaveValue("Rita Recruiter");
  expect(mocked.getProfile).not.toHaveBeenCalled();
});

it("does not show the recruiter profile to a job seeker", async () => {
  render(<App pages={pages} />);
  await screen.findByRole("heading", { name: "Your career profile" });
  expect(screen.queryByRole("button", { name: "Recruiter profile" })).not.toBeInTheDocument();
});
