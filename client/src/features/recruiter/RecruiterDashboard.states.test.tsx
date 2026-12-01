import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { RecruiterDashboard } from "./RecruiterDashboard";
import { recruiterApi, type JobPosting } from "./api";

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

const posting: JobPosting = {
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
  applicantCount: 0
};

it("shows loading indicators until posting and applicant requests resolve", async () => {
  let resolveJobs!: (jobs: JobPosting[]) => void;
  let resolveApplicants!: (applicants: []) => void;
  jest.mocked(recruiterApi.listJobs).mockImplementation(() => new Promise(resolve => { resolveJobs = resolve; }));
  jest.mocked(recruiterApi.listApplicants).mockImplementation(() => new Promise(resolve => { resolveApplicants = resolve; }));

  render(<RecruiterDashboard role="recruiter" companyName="Example Labs" />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading postings…");

  await act(async () => { resolveJobs([posting]); });
  fireEvent.click(await screen.findByRole("button", { name: "View applicants" }));
  expect(screen.getByRole("status")).toHaveTextContent("Loading applicants…");
  expect(screen.queryByText("No candidates have applied yet")).not.toBeInTheDocument();

  await act(async () => { resolveApplicants([]); });
  expect(await screen.findByText("No candidates have applied yet")).toBeInTheDocument();
});
