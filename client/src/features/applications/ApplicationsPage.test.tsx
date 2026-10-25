import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ApplicationsPage } from "./ApplicationsPage";

const now = new Date().toISOString();
const resume = {
  id: "resume-1", currentVersionId: "version-2", originalName: "resume-v2.pdf", mimeType: "application/pdf", size: 100,
  uploadedAt: now, versions: []
};
const jobs = [
  { id: "job-1", title: "QA Intern", companyName: "Example Labs", location: "Remote" },
  { id: "job-2", title: "Backend Co-op", companyName: "Sample Systems", location: "Montreal" }
];
const existing = {
  id: "app-1", jobId: "job-2", jobTitle: "Backend Co-op", companyName: "Sample Systems", candidateName: "Demo",
  resume: { resumeId: "resume-1", versionId: "version-1", originalName: "resume-v1.pdf", mimeType: "application/pdf", size: 90, uploadedAt: now },
  status: "Interview", submittedAt: now,
  history: [{ status: "Applied", changedAt: now, changedBy: "u" }, { status: "Under Review", changedAt: now, changedBy: "r" }, { status: "Interview", changedAt: now, changedBy: "r" }]
};

let fetchMock: jest.Mock;
beforeEach(() => {
  fetchMock = jest.fn((input: RequestInfo, init?: RequestInit) => {
    const url = String(input);
    let body: unknown = {};
    let status = 200;
    if (url === "/api/applications") body = [existing];
    if (url === "/api/jobs?limit=100") body = { jobs, pagination: { page: 1, limit: 100, total: jobs.length, totalPages: 1 } };
    if (url === "/api/resumes") body = [resume];
    if (url === "/api/jobs/job-1/applications" && init?.method === "POST") {
      status = 201;
      body = { id: "app-2", status: "Applied", submittedAt: now, confirmation: "Application submitted. Your application ID is app-2." };
    }
    return Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(body) } as Response);
  });
  global.fetch = fetchMock as unknown as typeof fetch;
});

it("shows my applications with current status and recorded history", async () => {
  render(<ApplicationsPage />);
  expect(await screen.findByRole("heading", { name: "Backend Co-op" })).toBeInTheDocument();
  expect(screen.getByText("Interview", { selector: ".status-badge" })).toBeInTheDocument();
  expect(screen.getByText("Resume: resume-v1.pdf")).toBeInTheDocument();
  const history = screen.getByRole("list", { name: "Status history for Backend Co-op" });
  expect(within(history).getAllByRole("listitem")).toHaveLength(3);
});

it("marks jobs already applied to and submits the chosen resume version", async () => {
  render(<ApplicationsPage />);
  await screen.findByRole("heading", { name: "Backend Co-op" });
  expect(screen.getByRole("option", { name: /Backend Co-op.*\(applied\)/ })).toBeDisabled();

  fireEvent.change(screen.getByLabelText("Job"), { target: { value: "job-1" } });
  fireEvent.change(screen.getByLabelText(/^Resume/), { target: { value: "resume-1" } });
  fireEvent.click(screen.getByRole("button", { name: "Submit application" }));

  expect(await screen.findByText("Application submitted. Your application ID is app-2.")).toBeInTheDocument();
  const post = fetchMock.mock.calls.find(([url, init]) => url === "/api/jobs/job-1/applications" && init?.method === "POST");
  expect(JSON.parse(post[1].body)).toEqual({ resumeId: "resume-1", resumeVersionId: "version-2" });
});

it("asks for a resume first when the user has none", async () => {
  fetchMock.mockImplementation((input: RequestInfo) => {
    const url = String(input);
    const body = url === "/api/jobs?limit=100" ? { jobs, pagination: { page: 1, limit: 100, total: 2, totalPages: 1 } } : [];
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) } as Response);
  });
  render(<ApplicationsPage />);
  await waitFor(() => expect(screen.getByText(/Upload a resume/)).toBeInTheDocument());
  expect(screen.getByText("You have not applied to any jobs yet.")).toBeInTheDocument();
});
