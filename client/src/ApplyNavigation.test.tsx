import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";
import { api } from "./api";
import { JobsPage } from "./features/jobs/JobsPage";
import { ApplicationsPage } from "./features/applications/ApplicationsPage";

jest.mock("./api");
const mocked = jest.mocked(api);
const candidate = { id: "alice", fullName: "Alice Tester", email: "alice@example.com", role: "job_seeker" as const };
const jobs = ["A", "B"].map((name, index) => ({
  id: `00000000-0000-4000-8000-00000000000${index + 1}`, title: `Synthetic job ${name}`,
  companyName: "Synthetic Labs", location: "Montreal", category: "Engineering",
  description: `Synthetic description ${name}`, status: "active", createdAt: "2026-10-25", updatedAt: "2026-10-25"
}));
const pages = { jobs: JobsPage, applications: ApplicationsPage };

beforeEach(() => {
  jest.resetAllMocks();
  mocked.me.mockResolvedValue(candidate);
  mocked.getProfile.mockResolvedValue({ fullName: candidate.fullName, headline: "", location: "", skills: [], updatedAt: "2026-10-25" });
  mocked.listResumes.mockResolvedValue([{ id: "resume", originalName: "synthetic.pdf", currentVersionId: "version", mimeType: "application/pdf", size: 10, uploadedAt: "2026-10-25", versions: [] }]);
  global.fetch = jest.fn(async (input) => {
    const url = String(input);
    const body = url === "/api/applications" ? []
      : url.startsWith("/api/jobs?") ? { jobs, pagination: { page: 1, limit: 20, total: 2, totalPages: 1 } }
      : jobs.find(job => url === `/api/jobs/${job.id}`);
    if (!body) throw new Error(`Unexpected request: ${url}`);
    return { ok: true, json: async () => body } as Response;
  });
});

async function apply(index: number) {
  fireEvent.click(await screen.findByRole("button", { name: "Jobs" }));
  fireEvent.click(await screen.findByRole("button", { name: `View details for ${jobs[index].title}` }));
  fireEvent.click(await screen.findByRole("button", { name: "Apply for this job" }));
  await waitFor(() => expect(screen.getByLabelText("Job")).toHaveValue(jobs[index].id));
  expect(screen.getByRole("button", { name: "My applications" })).toHaveAttribute("aria-current", "page");
}

it("opens the real form for A, then B, and a repeated selection without submitting", async () => {
  render(<App pages={pages} />);
  await apply(0);
  await apply(1);
  await apply(1);
  expect(screen.getByRole("button", { name: "Submit application" })).toBeInTheDocument();
  expect(jest.mocked(fetch).mock.calls.every(([, options]) => !options?.method || options.method === "GET")).toBe(true);
});

it("clears pending selection on direct navigation, including clicking the active applications tab", async () => {
  render(<App pages={pages} />);
  await apply(0);
  fireEvent.click(screen.getByRole("button", { name: "My applications" }));
  await waitFor(() => expect(screen.getByLabelText("Job")).toHaveValue(""));
  await apply(1);
  fireEvent.click(screen.getByRole("button", { name: "Profile & resumes" }));
  fireEvent.click(screen.getByRole("button", { name: "My applications" }));
  await waitFor(() => expect(screen.getByLabelText("Job")).toHaveValue(""));
});

it.each([candidate, { ...candidate, id: "bob", email: "bob@example.com" }])("clears pending selection after logout/login for $id", async account => {
  mocked.logout.mockResolvedValue(undefined);
  mocked.authenticate.mockResolvedValue(account);
  render(<App pages={pages} />);
  await apply(0);
  fireEvent.click(screen.getByRole("button", { name: "Log out" }));
  fireEvent.change(await screen.findByLabelText("Email"), { target: { value: account.email } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "Synthetic-password-123" } });
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
  fireEvent.click(await screen.findByRole("button", { name: "My applications" }));
  await waitFor(() => expect(screen.getByLabelText("Job")).toHaveValue(""));
});
