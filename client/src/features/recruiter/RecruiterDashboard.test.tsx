import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { RecruiterDashboard } from "./RecruiterDashboard";
import { recruiterApi, type Applicant, type JobPosting } from "./api";

jest.mock("./api", () => ({
  APPLICATION_STATUSES: ["Applied", "Under Review", "Interview", "Offered", "Rejected"],
  recruiterApi: {
    listJobs: jest.fn(),
    createJob: jest.fn(),
    updateJob: jest.fn(),
    deleteJob: jest.fn(),
    listApplicants: jest.fn(),
    updateApplicationStatus: jest.fn()
  },
  resumeContentUrl: (resume: { id: string; versionId: string }) =>
    `/api/resumes/${encodeURIComponent(resume.id)}/versions/${encodeURIComponent(resume.versionId)}/content`
}));

const activePosting: JobPosting = {
  id: "job-1",
  title: "Software Engineer",
  companyName: "Example Labs",
  description: "Build useful software with a collaborative team.",
  location: "Montreal, QC",
  category: "Engineering",
  workplaceType: "Hybrid",
  status: "active",
  createdAt: "2026-10-18T12:00:00.000Z",
  updatedAt: "2026-10-18T12:00:00.000Z",
  applicantCount: 1
};

const applicant: Applicant = {
  id: "application-1",
  candidate: { fullName: "Candidate Tester", location: "Montreal, QC" },
  resume: { id: "resume-1", versionId: "version-2", originalName: "candidate.pdf" },
  status: "Under Review",
  submittedAt: "2026-10-18T15:00:00.000Z",
  history: [
    { status: "Applied", changedAt: "2026-10-18T15:00:00.000Z", changedBy: "candidate-1" },
    { status: "Under Review", changedAt: "2026-10-19T15:00:00.000Z", changedBy: "recruiter-1" }
  ]
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(recruiterApi.listJobs).mockResolvedValue([activePosting]);
  jest.mocked(recruiterApi.updateJob).mockResolvedValue({ ...activePosting, status: "closed" });
  jest.mocked(recruiterApi.listApplicants).mockResolvedValue([applicant]);
});

it("shows recruiter-owned postings and supports close and applicant review", async () => {
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);

  expect(await screen.findByRole("heading", { name: "Software Engineer" })).toBeInTheDocument();
  expect(screen.getByText("1 applicant")).toBeInTheDocument();
  expect(screen.getByText(/Posted/)).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText("Options for Software Engineer"));
  fireEvent.click(screen.getByRole("button", { name: "Close posting" }));
  await waitFor(() => expect(recruiterApi.updateJob).toHaveBeenCalledWith("job-1", { status: "closed" }));
  expect(await screen.findByRole("button", { name: "Reopen posting" })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "View applicants" }));
  expect(await screen.findByRole("heading", { name: "Applicants for Software Engineer" })).toBeInTheDocument();
  expect(await screen.findByText("Candidate Tester")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "View submitted resume: candidate.pdf · version version-2" }))
    .toHaveAttribute("href", "/api/resumes/resume-1/versions/version-2/content");
});

it("updates applicant status through the shared service and shows persisted history", async () => {
  const history = [
    ...applicant.history,
    { status: "Interview" as const, changedAt: "2026-10-20T15:00:00.000Z", changedBy: "recruiter-1" }
  ];
  jest.mocked(recruiterApi.updateApplicationStatus).mockResolvedValue({ status: "Interview", history });
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Software Engineer" });
  fireEvent.click(screen.getByRole("button", { name: "View applicants" }));
  await screen.findByText("Candidate Tester");

  fireEvent.change(screen.getByRole("combobox", { name: "Status for Candidate Tester" }), { target: { value: "Interview" } });

  await waitFor(() => expect(recruiterApi.updateApplicationStatus).toHaveBeenCalledWith("application-1", "Interview"));
  expect(await screen.findByText(/Status: Interview/)).toBeInTheDocument();
  fireEvent.click(screen.getByText("Status history"));
  expect(screen.getByText(/Interview ·/, { selector: "li" })).toBeInTheDocument();
});

it("confirms deletion and removes a successfully deleted posting", async () => {
  jest.mocked(recruiterApi.deleteJob).mockResolvedValueOnce(undefined);
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  expect(await screen.findByRole("heading", { name: "Software Engineer" })).toBeInTheDocument();

  fireEvent.click(screen.getByLabelText("Options for Software Engineer"));
  fireEvent.click(screen.getByRole("button", { name: "Delete posting" }));

  const dialog = screen.getByRole("dialog", { name: "Delete job posting?" });
  expect(dialog).toHaveTextContent('Are you sure you want to permanently delete "Software Engineer"?');
  expect(recruiterApi.deleteJob).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Delete Posting" }));

  await waitFor(() => expect(recruiterApi.deleteJob).toHaveBeenCalledWith("job-1"));
  expect(await screen.findByText("You have no postings yet")).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Posting deleted.");
});

it("cancels deletion without calling the API", async () => {
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  expect(await screen.findByRole("heading", { name: "Software Engineer" })).toBeInTheDocument();

  fireEvent.click(screen.getByLabelText("Options for Software Engineer"));
  fireEvent.click(screen.getByRole("button", { name: "Delete posting" }));
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Software Engineer" })).toBeInTheDocument();
  expect(recruiterApi.deleteJob).not.toHaveBeenCalled();
});

it("keeps the delete confirmation open and shows an error when deletion fails", async () => {
  jest.mocked(recruiterApi.deleteJob).mockRejectedValueOnce(new Error("This posting has applicants and cannot be deleted."));
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  expect(await screen.findByRole("heading", { name: "Software Engineer" })).toBeInTheDocument();

  fireEvent.click(screen.getByLabelText("Options for Software Engineer"));
  fireEvent.click(screen.getByRole("button", { name: "Delete posting" }));
  fireEvent.click(screen.getByRole("button", { name: "Delete Posting" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("This posting has applicants and cannot be deleted.");
  expect(screen.getByRole("dialog", { name: "Delete job posting?" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Software Engineer" })).toBeInTheDocument();
  expect(recruiterApi.deleteJob).toHaveBeenCalledWith("job-1");
});

it("does not render the recruiter workspace for another role", () => {
  render(<RecruiterDashboard role="job_seeker" />);
  expect(screen.getByRole("alert")).toHaveTextContent("Recruiter access is required.");
  expect(recruiterApi.listJobs).not.toHaveBeenCalled();
});

it("does not present a missing application-service response as an empty applicant list", async () => {
  jest.mocked(recruiterApi.listApplicants).mockRejectedValueOnce(new Error("The application service is not connected yet."));
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Software Engineer" });
  fireEvent.click(screen.getByRole("button", { name: "View applicants" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("The application service is not connected yet.");
  expect(screen.queryByText("No candidates have applied yet")).not.toBeInTheDocument();
});

it("opens the posting form only on request and exposes category and workplace selectors", async () => {
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Software Engineer" });

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Post a New Job" }));
  const dialog = screen.getByRole("dialog");
  expect(dialog).toBeInTheDocument();
  expect(dialog).toHaveTextContent("Company on this posting: Example Labs");
  expect(screen.queryByLabelText("Company")).not.toBeInTheDocument();
  expect(screen.getByLabelText("Category")).toHaveProperty("tagName", "SELECT");
  expect(screen.getByLabelText("Workplace type")).toHaveProperty("tagName", "SELECT");
  expect(screen.getByText(/clear, accurate details/i)).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Role details" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Location and work setup" })).toBeInTheDocument();
  expect(screen.getByText("0/5000")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Create posting" })).toHaveClass("recruiter-form-submit");
  expect(screen.getByRole("button", { name: "Cancel" })).toHaveClass("recruiter-cancel");
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("shows a first-posting action in the empty state but hides the header action until a posting exists", async () => {
  jest.mocked(recruiterApi.listJobs).mockResolvedValueOnce([]);
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);

  expect(await screen.findByText("You have no postings yet")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Post a New Job" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "+ Create your first posting" }));
  expect(screen.getByRole("dialog", { name: "Create a posting" })).toBeInTheDocument();
});

it("shows the applicant empty state and offers a copy-link action", async () => {
  jest.mocked(recruiterApi.listApplicants).mockResolvedValueOnce([]);
  const writeText = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Software Engineer" });
  fireEvent.click(screen.getByRole("button", { name: "View applicants" }));

  expect(await screen.findByText("No candidates have applied yet")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Copy Job Link" }));
  await waitFor(() => expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/api/jobs/job-1`));
});

it("clears the success toast after four seconds", async () => {
  jest.useFakeTimers();
  try {
    const created = { ...activePosting, id: "job-2", title: "Designer", applicantCount: 0 };
    jest.mocked(recruiterApi.createJob).mockResolvedValueOnce(created);
    render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
    await act(async () => { await Promise.resolve(); });
    fireEvent.click(screen.getByRole("button", { name: "Post a New Job" }));
    fireEvent.change(screen.getByLabelText("Job title"), { target: { value: "Designer" } });
    fireEvent.change(screen.getByLabelText(/Description/), { target: { value: "Create accessible product experiences." } });
    fireEvent.change(screen.getByLabelText("Location"), { target: { value: "Montreal, QC" } });
    fireEvent.change(screen.getByLabelText("Category"), { target: { value: "Design" } });
    fireEvent.click(screen.getByRole("button", { name: "Create posting" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Posting created.");
    expect(recruiterApi.createJob).toHaveBeenCalledWith(expect.objectContaining({
      category: "Design",
      workplaceType: "Remote"
    }));
    expect(recruiterApi.createJob).toHaveBeenCalledWith(expect.not.objectContaining({ companyName: expect.anything() }));
    act(() => { jest.advanceTimersByTime(4000); });
    expect(screen.queryByText("Posting created.")).not.toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});

it("does not open the posting form when the recruiter has no saved company name", async () => {
  render(<RecruiterDashboard role="recruiter" />);
  await screen.findByRole("heading", { name: "Software Engineer" });
  fireEvent.click(screen.getByRole("button", { name: "Post a New Job" }));

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(screen.getByRole("alert")).toHaveTextContent(/company name is required/i);
});
