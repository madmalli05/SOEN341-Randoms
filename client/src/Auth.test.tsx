import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import App from "./App";
import { api } from "./api";
jest.mock("./api");
const mocked = jest.mocked(api);
const user = { id: "alice", fullName: "Alice Tester", email: "alice@example.com" };
beforeEach(() => {
  jest.resetAllMocks();
  mocked.me.mockResolvedValue(null);
  mocked.getProfile.mockResolvedValue({ ...user, headline: "Student", location: "Montreal", skills: [], updatedAt: "2026-10-01" });
  mocked.listResumes.mockResolvedValue([]);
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
  expect(mocked.authenticate).toHaveBeenCalledWith("register", { fullName: user.fullName, email: user.email, password: "Demo-password-123" });
  fireEvent.click(screen.getByRole("button", { name: "Log out" }));
  await waitFor(() => expect(screen.queryByRole("heading", { name: "Your career profile" })).not.toBeInTheDocument());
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
