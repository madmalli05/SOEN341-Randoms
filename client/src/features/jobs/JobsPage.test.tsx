import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { JobsPage, APPLY_JOB_EVENT } from "./JobsPage";
import type { Job } from "./jobsApi";
const job: Job = { id: "job/one", title: "Frontend developer", companyName: "Example", location: "Montreal", category: "Engineering", description: "Build accessible interfaces.\nCollaborate with the team.", status: "active", createdAt: "2026-10-24T00:00:00Z", updatedAt: "2026-10-24T00:00:00Z" };
const result = (jobs = [job], page = 1, totalPages = 1) => ({ jobs, pagination: { page, limit: 20, total: jobs.length, totalPages } });
const reply = (body: unknown, ok = true) => Promise.resolve({ ok, json: async () => body } as Response);
let fetchMock: jest.Mock;
beforeEach(() => { fetchMock = jest.fn(); global.fetch = fetchMock; });

it("loads listings, combines encoded filters and clears them", async () => {
  fetchMock.mockImplementation(() => reply(result()));
  render(<JobsPage />);
  expect(screen.getByText("Loading jobs…")).toBeInTheDocument();
  await screen.findByRole("button", { name: /View details/ });
  fireEvent.change(screen.getByLabelText("Keyword"), { target: { value: " React & UI " } });
  fireEvent.change(screen.getByLabelText("Location"), { target: { value: "Montréal" } });
  fireEvent.change(screen.getByLabelText("Category"), { target: { value: "Engineering" } });
  fireEvent.click(screen.getByText("Search jobs"));
  await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/api/jobs?page=1&limit=20&keyword=React+%26+UI&location=Montr%C3%A9al&category=Engineering", expect.anything()));
  fireEvent.click(screen.getByText("Clear filters"));
  await waitFor(() => expect(screen.getByLabelText("Keyword")).toHaveValue(""));
  expect(fetchMock.mock.calls.at(-1)[0]).toBe("/api/jobs?page=1&limit=20");
});

it("fetches authoritative details and passes the selected ID to applications", async () => {
  fetchMock.mockImplementation((url: string) => reply(url.includes("job%2Fone") ? job : result()));
  const onApply = jest.fn(); render(<JobsPage onApply={onApply} />);
  fireEvent.click(await screen.findByRole("button", { name: /View details/ }));
  expect(screen.getByText("Loading job details…")).toBeInTheDocument();
  fireEvent.click(await screen.findByText("Apply for this job"));
  expect(onApply).toHaveBeenCalledWith(job.id);
  expect(within(screen.getByRole("region", { name: "Job details" })).getByText(/Build accessible interfaces/)).toBeInTheDocument();
});

it("recovers from list errors and displays an empty result", async () => {
  fetchMock.mockImplementationOnce(() => reply({ error: "Service unavailable" }, false)).mockImplementation(() => reply(result([])));
  render(<JobsPage />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Service unavailable");
  fireEvent.click(screen.getByText("Retry jobs"));
  expect(await screen.findByText(/No jobs match/)).toBeInTheDocument();
});

it("shows a closed/missing job error and retries details without offering apply", async () => {
  fetchMock.mockImplementation((url: string) => reply(url.includes("job%2Fone") ? { error: "Active job posting not found." } : result(), !url.includes("job%2Fone")));
  render(<JobsPage />); fireEvent.click(await screen.findByRole("button", { name: /View details/ }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Active job posting not found.");
  expect(screen.queryByText("Apply for this job")).not.toBeInTheDocument();
  fetchMock.mockImplementation(() => reply(job));
  fireEvent.click(screen.getByText("Retry details"));
  expect(await screen.findByText("Apply for this job")).toBeEnabled();
});

it("paginates with filters and resets to page one for a new search", async () => {
  fetchMock.mockImplementation((url: string) => reply(result([job], url.includes("page=2") ? 2 : 1, 2)));
  render(<JobsPage />); fireEvent.click(await screen.findByText("Next"));
  await screen.findByText("Page 2 of 2");
  expect(screen.getByText("Next")).toBeDisabled();
  fireEvent.click(screen.getByText("Search jobs"));
  await screen.findByText("Page 1 of 2");
  expect(screen.getByText("Previous")).toBeDisabled();
});

it("ignores stale details after a new selection", async () => {
  let resolveOld!: (response: Response) => void;
  const second = { ...job, id: "second", title: "Designer" };
  fetchMock.mockImplementation((url: string) => url.includes("job%2Fone") ? new Promise(resolve => { resolveOld = resolve; }) : reply(url.endsWith("/second") ? second : result([job, second])));
  render(<JobsPage />); fireEvent.click(await screen.findByRole("button", { name: /View details for Frontend/ }));
  fireEvent.click(screen.getByRole("button", { name: /View details for Designer/ }));
  await screen.findByText("Apply for this job");
  resolveOld(await reply(job));
  await waitFor(() => expect(within(screen.getByRole("region", { name: "Job details" })).getByRole("heading", { name: "Designer" })).toBeInTheDocument());
});

it("provides the no-prop event handoff and truthfully reports an unavailable flow", async () => {
  fetchMock.mockImplementation((url: string) => reply(url.includes("job%2Fone") ? job : result()));
  render(<JobsPage />); fireEvent.click(await screen.findByRole("button", { name: /View details/ }));
  fireEvent.click(await screen.findByText("Apply for this job"));
  expect(screen.getByText(/No application has been submitted/)).toBeInTheDocument();
  const listener = jest.fn((event: Event) => event.preventDefault());
  window.addEventListener(APPLY_JOB_EVENT, listener);
  try {
    fireEvent.click(screen.getByText("Apply for this job"));
    expect((listener.mock.calls[0][0] as CustomEvent).detail).toEqual({ jobId: job.id });
    expect(screen.getByText("Application flow opened for this job.")).toBeInTheDocument();
  } finally { window.removeEventListener(APPLY_JOB_EVENT, listener); }
});

// Sprint 3 #91/#93: deadline display and the per-job deadline reminder opt-in.
it("shows the deadline and toggles a deadline reminder for the selected job", async () => {
  const withDeadline: Job = { ...job, deadline: "2026-11-20" };
  let enabled = false;
  fetchMock.mockImplementation((url: string, init?: RequestInit) => {
    if (url.startsWith("/api/jobs?")) return reply(result([withDeadline]));
    if (url === "/api/jobs/job%2Fone") return reply(withDeadline);
    if (url === "/api/resumes") return reply([]); // requested by the #92 AI-suggestions panel once both features are merged
    if (url === "/api/jobs/job%2Fone/reminder") {
      if (init?.method === "PUT") { enabled = true; return reply({ enabled, deadline: "2026-11-20" }); }
      if (init?.method === "DELETE") { enabled = false; return Promise.resolve({ ok: true, status: 204, json: async () => ({}) } as Response); }
      return reply({ enabled, deadline: "2026-11-20" });
    }
    throw new Error(`Unexpected ${url}`);
  });
  render(<JobsPage />);
  expect(await screen.findByText(/Apply by/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /View details/ }));
  fireEvent.click(await screen.findByRole("button", { name: "Remind me before the deadline" }));
  expect(await screen.findByRole("button", { name: "Reminder on: turn off" })).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(screen.getByRole("button", { name: "Reminder on: turn off" }));
  expect(await screen.findByRole("button", { name: "Remind me before the deadline" })).toHaveAttribute("aria-pressed", "false");
  expect(fetchMock.mock.calls.filter(([url, init]) => url === "/api/jobs/job%2Fone/reminder" && init?.method).map(([, init]) => init.method)).toEqual(["PUT", "DELETE"]);
});

it("does not offer a reminder for postings without a deadline", async () => {
  fetchMock.mockImplementation((url: string) => url.startsWith("/api/jobs?") ? reply(result()) : url === "/api/jobs/job%2Fone" ? reply(job) : Promise.reject(new Error(`Unexpected ${url}`)));
  render(<JobsPage />);
  fireEvent.click(await screen.findByRole("button", { name: /View details/ }));
  await screen.findByRole("button", { name: "Apply for this job" });
  expect(screen.queryByRole("button", { name: /Remind me/ })).not.toBeInTheDocument();
  expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith("/reminder"))).toBe(false);
});


it("drops a late reminder update after selecting another job", async () => {
  const first = { ...job, deadline: "2026-12-20" };
  const second = { ...first, id: "second", title: "Designer" };
  let resolveOld!: (value: Response) => void;
  fetchMock.mockImplementation((url: string, init?: RequestInit) => {
    if (url.startsWith("/api/jobs?")) return reply(result([first, second]));
    if (url === "/api/jobs/job%2Fone") return reply(first);
    if (url === "/api/jobs/second") return reply(second);
    if (url === "/api/resumes") return reply([]);
    if (url.endsWith("/reminder")) {
      if (init?.method === "PUT") return new Promise(resolve => { resolveOld = resolve; });
      return reply({ enabled: false });
    }
    throw new Error(`Unexpected ${url}`);
  });
  render(<JobsPage />);
  fireEvent.click(await screen.findByRole("button", { name: /View details for Frontend/ }));
  fireEvent.click(await screen.findByRole("button", { name: "Remind me before the deadline" }));
  fireEvent.click(screen.getByRole("button", { name: /View details for Designer/ }));
  expect(screen.getByText("Loading job details…")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Apply for this job" })).not.toBeInTheDocument();
  await screen.findByRole("button", { name: "Remind me before the deadline" });
  await act(async () => resolveOld(await reply({ enabled: true })));
  expect(screen.getByRole("button", { name: "Remind me before the deadline" })).toHaveAttribute("aria-pressed", "false");
});
