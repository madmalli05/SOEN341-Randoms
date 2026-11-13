import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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
  formatDeadline: (date: string) => `deadline ${date}`,
  noApplicantFilters: { status: "", from: "", to: "" },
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
  deadline: "2099-12-31",
  acceptingApplications: true,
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
    fireEvent.change(screen.getByLabelText(/Application deadline/), { target: { value: "2099-06-30" } });
    fireEvent.click(screen.getByRole("button", { name: "Create posting" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Posting created.");
    expect(recruiterApi.createJob).toHaveBeenCalledWith(expect.objectContaining({
      category: "Design",
      workplaceType: "Remote",
      deadline: "2099-06-30"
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

// Sprint 3 #91: deadlines and lifecycle wording.
it("shows the deadline and flags active postings whose deadline has passed", async () => {
  jest.mocked(recruiterApi.listJobs).mockResolvedValue([
    activePosting,
    { ...activePosting, id: "job-2", title: "Expired role", deadline: "2026-01-01", acceptingApplications: false }
  ]);
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Expired role" });
  expect(screen.getAllByText(/Apply by deadline/)).toHaveLength(2);
  expect(screen.getAllByText("Deadline passed")).toHaveLength(1);
});

it("does not send an empty deadline when editing a posting created before Sprint 3", async () => {
  const legacy = { ...activePosting, deadline: undefined };
  jest.mocked(recruiterApi.listJobs).mockResolvedValue([legacy]);
  jest.mocked(recruiterApi.updateJob).mockResolvedValue({ ...legacy, title: "Renamed" });
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Software Engineer" });
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  fireEvent.change(screen.getByLabelText("Job title"), { target: { value: "Renamed" } });
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(recruiterApi.updateJob).toHaveBeenCalledWith("job-1", expect.not.objectContaining({ deadline: expect.anything() })));
});

it("shows the server's reason when a past-deadline posting cannot be reopened", async () => {
  jest.mocked(recruiterApi.listJobs).mockResolvedValue([{ ...activePosting, status: "closed", acceptingApplications: false, deadline: "2026-01-01" }]);
  jest.mocked(recruiterApi.updateJob).mockRejectedValue(new Error("The application deadline has passed. Set a new deadline to reopen this posting."));
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Software Engineer" });
  fireEvent.click(screen.getByLabelText("Options for Software Engineer"));
  fireEvent.click(screen.getByRole("button", { name: "Reopen posting" }));
  expect(await screen.findByText(/Set a new deadline to reopen/)).toBeInTheDocument();
});

it("explains that postings with applicants are closed, not deleted", async () => {
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Software Engineer" });
  fireEvent.click(screen.getByLabelText("Options for Software Engineer"));
  fireEvent.click(screen.getByRole("button", { name: "Delete posting" }));
  expect(screen.getByText(/cannot be deleted; close them instead/)).toBeInTheDocument();
  expect(screen.queryByText(/All applicant history for this job will be lost/)).not.toBeInTheDocument();
});

// Sprint 3 #94: dashboard counts, applicant filters and submitted details.
it("shows per-status counts on each posting", async () => {
  jest.mocked(recruiterApi.listJobs).mockResolvedValue([{ ...activePosting, applicantCount: 3, statusCounts: { Applied: 1, "Under Review": 0, Interview: 2, Offered: 0, Rejected: 0 } }]);
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  const counts = await screen.findByRole("list", { name: "Applicants by status for Software Engineer" });
  expect(counts).toHaveTextContent("Applied: 1");
  expect(counts).toHaveTextContent("Interview: 2");
  expect(counts).not.toHaveTextContent("Offered");
});

it("combines status and date filters, shows a filtered empty state and clears filters", async () => {
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Software Engineer" });
  fireEvent.click(screen.getByRole("button", { name: "View applicants" }));
  await screen.findByText("Candidate Tester");
  expect(recruiterApi.listApplicants).toHaveBeenLastCalledWith("job-1", { status: "", from: "", to: "" });

  jest.mocked(recruiterApi.listApplicants).mockResolvedValue([]);
  const filters = screen.getByRole("form", { name: "Filter applicants" });
  fireEvent.change(within(filters).getByLabelText("Status"), { target: { value: "Interview" } });
  fireEvent.change(within(filters).getByLabelText("Submitted from"), { target: { value: "2026-10-01" } });
  await waitFor(() => expect(recruiterApi.listApplicants).toHaveBeenLastCalledWith("job-1", { status: "Interview", from: "2026-10-01", to: "" }));
  expect(await screen.findByRole("heading", { name: "No applicants match these filters" })).toBeInTheDocument();

  jest.mocked(recruiterApi.listApplicants).mockResolvedValue([applicant]);
  fireEvent.click(within(filters).getByRole("button", { name: "Clear filters" }));
  await waitFor(() => expect(recruiterApi.listApplicants).toHaveBeenLastCalledWith("job-1", { status: "", from: "", to: "" }));
  expect(await screen.findByText("Candidate Tester")).toBeInTheDocument();
});

it("ignores a slow response for filters that were already changed", async () => {
  let resolveSlow: (value: Applicant[]) => void = () => undefined;
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Software Engineer" });
  fireEvent.click(screen.getByRole("button", { name: "View applicants" }));
  await screen.findByText("Candidate Tester");
  jest.mocked(recruiterApi.listApplicants)
    .mockImplementationOnce(() => new Promise(resolve => { resolveSlow = resolve; }))
    .mockResolvedValueOnce([{ ...applicant, id: "application-2", candidate: { fullName: "Fresh Result" } }]);
  const filters = screen.getByRole("form", { name: "Filter applicants" });
  fireEvent.change(within(filters).getByLabelText("Status"), { target: { value: "Applied" } });
  fireEvent.change(within(filters).getByLabelText("Status"), { target: { value: "Offered" } });
  expect(await screen.findByText("Fresh Result")).toBeInTheDocument();
  await act(async () => { resolveSlow([{ ...applicant, candidate: { fullName: "Stale Result" } }]); });
  expect(screen.queryByText("Stale Result")).not.toBeInTheDocument();
});

it("shows the cover letter and drops an applicant that leaves the active status filter", async () => {
  jest.mocked(recruiterApi.listApplicants).mockResolvedValue([{ ...applicant, coverLetter: "I enjoy building reliable APIs." }]);
  jest.mocked(recruiterApi.updateApplicationStatus).mockResolvedValue({ status: "Interview", history: applicant.history });
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Software Engineer" });
  fireEvent.click(screen.getByRole("button", { name: "View applicants" }));
  expect(await screen.findByText("I enjoy building reliable APIs.")).toBeInTheDocument();
  fireEvent.change(within(screen.getByRole("form", { name: "Filter applicants" })).getByLabelText("Status"), { target: { value: "Under Review" } });
  await waitFor(() => expect(recruiterApi.listApplicants).toHaveBeenLastCalledWith("job-1", { status: "Under Review", from: "", to: "" }));
  await screen.findByText("Candidate Tester");
  fireEvent.change(screen.getByLabelText("Status for Candidate Tester"), { target: { value: "Interview" } });
  await waitFor(() => expect(screen.queryByText("Candidate Tester")).not.toBeInTheDocument());
});

it("lets a recruiter edit other fields of a posting whose deadline already passed", async () => {
  const expired = { ...activePosting, deadline: "2026-01-01", acceptingApplications: false };
  jest.mocked(recruiterApi.listJobs).mockResolvedValue([expired]);
  jest.mocked(recruiterApi.updateJob).mockResolvedValue({ ...expired, title: "Renamed" });
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Software Engineer" });
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  const deadline = screen.getByLabelText(/Application deadline/) as HTMLInputElement;
  expect(deadline.min).toBe("");
  fireEvent.change(deadline, { target: { value: "2026-01-02" } });
  expect(deadline.min).not.toBe("");
  fireEvent.change(deadline, { target: { value: "2026-01-01" } });
  fireEvent.change(screen.getByLabelText("Job title"), { target: { value: "Renamed" } });
  fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
  await waitFor(() => expect(recruiterApi.updateJob).toHaveBeenCalledWith("job-1", expect.objectContaining({ title: "Renamed", deadline: "2026-01-01" })));
});

it("does not apply a slow status change to the list of a posting opened meanwhile", async () => {
  const second = { ...activePosting, id: "job-2", title: "Data Analyst" };
  jest.mocked(recruiterApi.listJobs).mockResolvedValue([activePosting, second]);
  let finish: (value: { status: "Interview"; history: Applicant["history"] }) => void = () => undefined;
  jest.mocked(recruiterApi.updateApplicationStatus).mockImplementation(() => new Promise(resolve => { finish = resolve; }));
  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  await screen.findByRole("heading", { name: "Data Analyst" });
  fireEvent.click(screen.getAllByRole("button", { name: "View applicants" })[0]);
  fireEvent.change(within(await screen.findByRole("form", { name: "Filter applicants" })).getByLabelText("Status"), { target: { value: "Under Review" } });
  await screen.findByText("Candidate Tester");
  fireEvent.change(screen.getByLabelText("Status for Candidate Tester"), { target: { value: "Interview" } });

  jest.mocked(recruiterApi.listApplicants).mockResolvedValue([{ ...applicant, id: "application-9", candidate: { fullName: "Other Candidate" }, status: "Applied" }]);
  fireEvent.click(screen.getAllByRole("button", { name: "View applicants" })[1]);
  expect(await screen.findByText("Other Candidate")).toBeInTheDocument();
  await act(async () => { finish({ status: "Interview", history: applicant.history }); });
  expect(screen.getByText("Other Candidate")).toBeInTheDocument();
});
