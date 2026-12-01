import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { JobsPage } from "./JobsPage";

// Issue #92 UI acceptance with a mocked API; no real provider, key or resume is used.
const job = { id: "job/one", title: "Frontend developer", companyName: "Example", location: "Montreal", category: "Engineering", description: "Build accessible interfaces and use TypeScript.", status: "active" as const, createdAt: "", updatedAt: "" };
const resume = { id: "resume-1", currentVersionId: "version-1", originalName: "resume.pdf", mimeType: "application/pdf", size: 10, uploadedAt: "", versions: [] };
const digest = "b".repeat(64);
// Sprint 4: the exact payload the preview shows, with its digest (the server recomputes it before any provider call).
const preview = {
  payload: {
    job: { title: job.title, category: job.category, description: job.description },
    profile: { skills: ["TypeScript"] },
    resume: { text: "Helped students with programming labs." }
  },
  digest,
  removed: { emails: 1, phones: 0, links: 0, postalCodes: 0, addresses: 0, names: 1 },
  truncated: false
};
const reply = (body: unknown, status = 200) => Promise.resolve({ ok: status >= 200 && status < 300, status, json: async () => body } as Response);
const suggestionCalls = () => fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/match-suggestions"));
const previewCalls = () => fetchMock.mock.calls.filter(([url]) => String(url).includes("/match-suggestions/preview"));

let fetchMock: jest.Mock;
let suggestionReply: () => Promise<Response>;

beforeEach(() => {
  suggestionReply = () => reply({
    matches: [{ skill: "TypeScript", requirement: "use TypeScript", evidence: "Helped students with programming labs." }],
    gaps: [],
    limitations: ["Suggestions use only the text you previewed."],
    notice: "AI suggestions used only the text shown in the preview."
  });
  fetchMock = jest.fn((url: string) => {
    if (url === "/api/jobs?page=1&limit=20") return reply({ jobs: [job], pagination: { page: 1, limit: 20, total: 1, totalPages: 1 } });
    if (url === "/api/jobs/job%2Fone") return reply(job);
    if (url === "/api/resumes") return reply([resume]);
    if (url.includes("/match-suggestions/preview")) return reply(preview);
    if (url.endsWith("/match-suggestions")) return suggestionReply();
    throw new Error("Unexpected URL " + url);
  });
  global.fetch = fetchMock;
});

const openJobAndOptIn = async () => {
  render(<JobsPage />);
  fireEvent.click(await screen.findByRole("button", { name: /View details/ }));
  const generate = await screen.findByRole("button", { name: "Generate suggestions" });
  expect(generate).toBeDisabled();
  fireEvent.change(await screen.findByLabelText("Resume"), { target: { value: resume.id } });
  expect(await screen.findByText("Text that will be sent")).toBeInTheDocument();
  expect(generate).toBeDisabled();
  fireEvent.click(screen.getByLabelText(/Send the text shown above/));
  expect(generate).toBeEnabled();
  return generate;
};

it("shows the exact text before any AI call, then sends only the previewed digest after consent", async () => {
  fireEvent.click(await openJobAndOptIn());
  expect(await screen.findByRole("heading", { name: "Possible matches" })).toBeInTheDocument();
  expect(document.querySelector(".match-preview pre")).toHaveTextContent("Helped students with programming labs.");
  expect(previewCalls()).toHaveLength(1);
  expect(suggestionCalls()).toHaveLength(1);
  expect(JSON.parse(suggestionCalls()[0][1].body)).toEqual({ resumeId: resume.id, versionId: resume.currentVersionId, consent: true, digest });
  expect(screen.getByText(/Suggestions use only the text you previewed/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Dismiss suggestions" }));
  expect(screen.queryByRole("heading", { name: "Possible matches" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Generate suggestions" }));
  await waitFor(() => expect(suggestionCalls()).toHaveLength(2));
});

// Sprint 4: redaction only removes the account and profile names, so the preview warns about other names.
it("warns that names other than the user's may remain in the previewed text", async () => {
  render(<JobsPage />);
  fireEvent.click(await screen.findByRole("button", { name: /View details/ }));
  fireEvent.change(await screen.findByLabelText("Resume"), { target: { value: resume.id } });
  expect(await screen.findByText("Text that will be sent")).toBeInTheDocument();
  expect(screen.getByText("Names other than yours may remain in this text. Check it before you consent.")).toBeInTheDocument();
});

it("shows a recoverable provider error and keeps Apply available", async () => {
  suggestionReply = () => reply({ error: "AI suggestions are temporarily busy. Try again shortly." }, 429);
  fireEvent.click(await openJobAndOptIn());
  expect(await screen.findByRole("alert")).toHaveTextContent("temporarily busy");
  expect(screen.getByRole("button", { name: "Apply for this job" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Generate suggestions" })).toBeEnabled();
});

it("does not call the AI endpoint when the user has no resume", async () => {
  fetchMock.mockImplementation((url: string) => {
    if (url === "/api/resumes") return reply([]);
    if (url === "/api/jobs?page=1&limit=20") return reply({ jobs: [job], pagination: { page: 1, limit: 20, total: 1, totalPages: 1 } });
    if (url === "/api/jobs/job%2Fone") return reply(job);
    throw new Error("Unexpected URL " + url);
  });
  render(<JobsPage />);
  fireEvent.click(await screen.findByRole("button", { name: /View details/ }));
  expect(await screen.findByText(/Add a resume in Profile/)).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Generate suggestions" })).toBeDisabled();
  expect(suggestionCalls()).toHaveLength(0);
  expect(previewCalls()).toHaveLength(0);
});

it("drops a late reply for a job that is no longer selected", async () => {
  const other = { ...job, id: "job-two", title: "Backend developer" };
  let resolveLate: (value: Response) => void = () => undefined;
  fetchMock.mockImplementation((url: string) => {
    if (url === "/api/jobs?page=1&limit=20") return reply({ jobs: [job, other], pagination: { page: 1, limit: 20, total: 2, totalPages: 1 } });
    if (url === "/api/jobs/job%2Fone") return reply(job);
    if (url === "/api/jobs/job-two") return reply(other);
    if (url === "/api/resumes") return reply([resume]);
    if (url.includes("/match-suggestions/preview")) return reply(preview);
    if (url.endsWith("/match-suggestions")) return new Promise<Response>(resolve => { resolveLate = resolve; });
    throw new Error("Unexpected URL " + url);
  });
  render(<JobsPage />);
  fireEvent.click(await screen.findByRole("button", { name: "View details for Frontend developer" }));
  fireEvent.change(await screen.findByLabelText("Resume"), { target: { value: resume.id } });
  expect(await screen.findByText("Text that will be sent")).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText(/Send the text shown above/));
  fireEvent.click(screen.getByRole("button", { name: "Generate suggestions" }));
  expect(await screen.findByRole("button", { name: "Generating…" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "View details for Backend developer" }));
  expect(await screen.findByRole("heading", { name: "Backend developer" })).toBeInTheDocument();
  await act(async () => { resolveLate({ ok: true, status: 200, json: async () => ({ matches: [{ skill: "TypeScript", requirement: "use TypeScript", evidence: "late" }], gaps: [], limitations: [], notice: "late" }) } as Response); });
  expect(screen.queryByRole("heading", { name: "Possible matches" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Generate suggestions" })).toBeInTheDocument();
});
