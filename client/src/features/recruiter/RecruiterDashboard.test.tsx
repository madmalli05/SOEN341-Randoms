import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { RecruiterDashboard } from "./RecruiterDashboard";
import { recruiterApi, type Applicant, type JobPosting } from "./api";

jest.mock("./api", () => ({
  recruiterApi: {
    listJobs: jest.fn(),
    createJob: jest.fn(),
    updateJob: jest.fn(),
    listApplicants: jest.fn()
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
  status: "active",
  createdAt: "2026-10-18T12:00:00.000Z",
  updatedAt: "2026-10-18T12:00:00.000Z"
};

const applicant: Applicant = {
  id: "application-1",
  candidate: { fullName: "Candidate Tester", location: "Montreal, QC" },
  resume: { id: "resume-1", versionId: "version-2", originalName: "candidate.pdf" },
  status: "Under Review",
  submittedAt: "2026-10-18T15:00:00.000Z"
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(recruiterApi.listJobs).mockResolvedValue([activePosting]);
  jest.mocked(recruiterApi.updateJob).mockResolvedValue({ ...activePosting, status: "closed" });
  jest.mocked(recruiterApi.listApplicants).mockResolvedValue([applicant]);
});

it("shows recruiter-owned postings and supports close and applicant review", async () => {
  render(<RecruiterDashboard role="recruiter" />);

  expect(await screen.findByRole("heading", { name: "Software Engineer" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  await waitFor(() => expect(recruiterApi.updateJob).toHaveBeenCalledWith("job-1", { status: "closed" }));
  expect(await screen.findByRole("button", { name: "Reopen" })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "View applicants" }));
  expect(await screen.findByRole("heading", { name: "Applicants for Software Engineer" })).toBeInTheDocument();
  expect(await screen.findByText("Candidate Tester")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "View submitted resume: candidate.pdf · version version-2" }))
    .toHaveAttribute("href", "/api/resumes/resume-1/versions/version-2/content");
});

it("does not render the recruiter workspace for another role", () => {
  render(<RecruiterDashboard role="job_seeker" />);
  expect(screen.getByRole("alert")).toHaveTextContent("Recruiter access is required.");
  expect(recruiterApi.listJobs).not.toHaveBeenCalled();
});

it("does not present a missing application-service response as an empty applicant list", async () => {
  jest.mocked(recruiterApi.listApplicants).mockRejectedValueOnce(new Error("The application service is not connected yet."));
  render(<RecruiterDashboard role="recruiter" />);
  await screen.findByRole("heading", { name: "Software Engineer" });
  fireEvent.click(screen.getByRole("button", { name: "View applicants" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("The application service is not connected yet.");
  expect(screen.queryByText("No applicants are available for this posting.")).not.toBeInTheDocument();
});
