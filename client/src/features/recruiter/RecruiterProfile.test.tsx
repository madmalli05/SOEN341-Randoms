import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { RecruiterProfile } from "./RecruiterProfile";

// Mocked fetch only: no server, no real account.
const profile = { fullName: "Synthetic Recruiter", headline: "Recruiting team", location: "Montreal, QC", companyName: "CareerConnect Demo Labs" };
const reply = (body: unknown, status = 200) => Promise.resolve({ ok: status >= 200 && status < 300, status, json: async () => body } as Response);
const saveCalls = () => fetchMock.mock.calls.filter(([, init]) => init?.method === "PUT");

let fetchMock: jest.Mock;

beforeEach(() => {
  fetchMock = jest.fn((_url: string, init?: RequestInit) => init?.method === "PUT" ? reply({ ...profile, ...JSON.parse(String(init.body)) }) : reply(profile));
  global.fetch = fetchMock;
});

it("loads the saved values from GET /api/recruiter/profile", async () => {
  render(<RecruiterProfile />);
  expect(screen.getByRole("status")).toHaveTextContent("Loading your profile");
  expect(await screen.findByLabelText("Full name")).toHaveValue(profile.fullName);
  expect(screen.getByLabelText("Professional headline")).toHaveValue(profile.headline);
  expect(screen.getByLabelText("Location")).toHaveValue(profile.location);
  expect(fetchMock).toHaveBeenCalledWith("/api/recruiter/profile");
});

it("shows the company as read-only", async () => {
  render(<RecruiterProfile />);
  const company = await screen.findByLabelText(/^Company/);
  expect(company).toHaveValue("CareerConnect Demo Labs");
  expect(company).toHaveAttribute("readonly");
  expect(screen.getByText(/cannot be changed here/)).toBeInTheDocument();
});

it("saves valid changes with PUT and never sends the company name", async () => {
  render(<RecruiterProfile />);
  fireEvent.change(await screen.findByLabelText("Professional headline"), { target: { value: "Head of talent" } });
  fireEvent.click(screen.getByRole("button", { name: "Save profile" }));
  expect(await screen.findByText("Profile saved successfully.")).toBeInTheDocument();
  expect(saveCalls()).toHaveLength(1);
  const [url, init] = saveCalls()[0];
  expect(url).toBe("/api/recruiter/profile");
  expect(JSON.parse(init.body)).toEqual({ fullName: profile.fullName, headline: "Head of talent", location: profile.location });
  expect(screen.getByLabelText("Professional headline")).toHaveValue("Head of talent");
});

it("shows the server's validation messages without losing the typed values", async () => {
  fetchMock.mockImplementation((_url: string, init?: RequestInit) => init?.method === "PUT"
    ? reply({ error: "Please correct the profile fields.", details: ["Too small: expected string to have >=2 characters"] }, 400)
    : reply(profile));
  render(<RecruiterProfile />);
  fireEvent.change(await screen.findByLabelText("Full name"), { target: { value: "A" } });
  fireEvent.change(screen.getByLabelText("Location"), { target: { value: "Laval, QC" } });
  fireEvent.click(screen.getByRole("button", { name: "Save profile" }));
  const alert = await screen.findByRole("alert");
  expect(alert).toHaveTextContent("Please correct the profile fields.");
  expect(alert).toHaveTextContent("Too small: expected string to have >=2 characters");
  expect(screen.getByLabelText("Full name")).toHaveValue("A");
  expect(screen.getByLabelText("Location")).toHaveValue("Laval, QC");
  expect(screen.queryByText("Profile saved successfully.")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Save profile" })).toBeEnabled();
});

it("shows an error and a retry when the profile cannot be loaded", async () => {
  fetchMock.mockImplementationOnce(() => reply({ error: "Something went wrong." }, 500));
  render(<RecruiterProfile />);
  expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong.");
  expect(screen.queryByLabelText("Full name")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByLabelText("Full name")).toHaveValue(profile.fullName);
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
});
