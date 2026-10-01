import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ProfilePage as App } from "./App";

beforeEach(() => {
  global.fetch = jest.fn((input) => {
    const url = String(input);
    const body = url.endsWith("/api/profile")
      ? { fullName: "Demo User", headline: "Student", location: "Montreal", skills: ["Git"], updatedAt: new Date().toISOString() }
      : [];
    return Promise.resolve({ ok: true, json: () => Promise.resolve(body) } as Response);
  });
});

it("renders profile and resume sections", async () => {
  render(<App />);
  expect(await screen.findByDisplayValue("Demo User")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Resume library" })).toBeInTheDocument();
  expect(screen.getByLabelText("Resume file")).toBeInTheDocument();
});

