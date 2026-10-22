import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";
import { api } from "./api";
import { recruiterApi } from "./features/recruiter/api";
jest.mock("./api");
jest.mock("./features/recruiter/api");
const mocked = jest.mocked(api);
const mockedRecruiterApi = jest.mocked(recruiterApi);
const user = { id: "alice", fullName: "Alice Tester", email: "alice@example.com", role: "job_seeker" as const };
beforeEach(() => {
  jest.resetAllMocks();
  mocked.me.mockResolvedValue(null);
  mocked.getProfile.mockResolvedValue({ ...user, headline: "Student", location: "Montreal", skills: [], updatedAt: "2026-10-01" });
  mocked.listResumes.mockResolvedValue([]);
  mockedRecruiterApi.listJobs.mockResolvedValue([]);
});
it("registers from the form, opens the protected profile, and logs out", async () => {
  mocked.authenticate.mockResolvedValue(user); mocked.logout.mockResolvedValue(undefined);
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: "New here? Create an account" }));
  fireEvent.change(screen.getByLabelText("Full name"), { target: { value: user.fullName } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: user.email } });
  fireEvent.change(screen.getByLabelText(/Password/), { target: { value: "Demo-password-123" } });
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
  expect(await screen.findByRole("heading", { name: "Your career profile" })).toBeInTheDocument();
  expect(mocked.authenticate).toHaveBeenCalledWith("register", { fullName: user.fullName, email: user.email, password: "Demo-password-123", role: "job_seeker" });
  fireEvent.click(screen.getByRole("button", { name: "Log out" }));
  await waitFor(() => expect(screen.queryByRole("heading", { name: "Your career profile" })).not.toBeInTheDocument());
  expect(await screen.findByRole("heading", { name: "Log in" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Log in" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Create account" })).not.toBeInTheDocument();
});
it("shows invalid-login errors without opening the profile", async () => {
  mocked.authenticate.mockRejectedValue(new Error("Invalid email or password."));
  render(<App />);
  fireEvent.change(await screen.findByLabelText("Email"), { target: { value: user.email } });
  fireEvent.change(screen.getByLabelText(/Password/), { target: { value: "wrong-password" } });
  fireEvent.click(screen.getByRole("button", { name: "Log in" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password.");
  expect(mocked.getProfile).not.toHaveBeenCalled();
});
it("restores an existing session on refresh", async () => {
  mocked.me.mockResolvedValue(user); render(<App />);
  expect(await screen.findByDisplayValue("Alice Tester")).toBeInTheDocument();
});

it("registers a recruiter from the checkbox and limits their workspace to the recruiter dashboard", async () => {
  const recruiter = { ...user, role: "recruiter" as const };
  mocked.authenticate.mockResolvedValue(recruiter);
  render(<App />);

  fireEvent.click(await screen.findByRole("button", { name: "New here? Create an account" }));
  fireEvent.change(screen.getByLabelText("Full name"), { target: { value: user.fullName } });
  fireEvent.change(await screen.findByLabelText("Email"), { target: { value: user.email } });
  fireEvent.change(screen.getByLabelText(/Password/), { target: { value: "Demo-password-123" } });
  fireEvent.click(screen.getByRole("checkbox", { name: /Create a recruiter account/ }));
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));

  expect(await screen.findByRole("heading", { name: "Recruiter dashboard" })).toBeInTheDocument();
  expect(mockedRecruiterApi.listJobs).toHaveBeenCalledTimes(1);
  expect(mocked.authenticate).toHaveBeenCalledWith("register", {
    fullName: user.fullName,
    email: user.email,
    password: "Demo-password-123",
    role: "recruiter"
  });
  expect(screen.queryByRole("button", { name: "Profile" })).not.toBeInTheDocument();
  expect(mocked.getProfile).not.toHaveBeenCalled();
});

it("opens the recruiter dashboard when restoring a recruiter session", async () => {
  mocked.me.mockResolvedValue({ ...user, role: "recruiter" });
  render(<App />);

  expect(await screen.findByRole("heading", { name: "Recruiter dashboard" })).toBeInTheDocument();
  expect(mockedRecruiterApi.listJobs).toHaveBeenCalledTimes(1);
});
