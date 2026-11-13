import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ProfilePage as App } from "./App";

const profile = { fullName: "Demo User", headline: "Student", location: "Montreal", skills: ["Git"], updatedAt: new Date().toISOString() };
const resume = {
  id: "resume-1", currentVersionId: "version-2", originalName: "resume-v2.pdf", mimeType: "application/pdf", size: 100,
  uploadedAt: new Date().toISOString(), versions: [
    { id: "version-1", originalName: "resume-v1.pdf", mimeType: "application/pdf", size: 90, uploadedAt: new Date().toISOString() },
    { id: "version-2", originalName: "resume-v2.pdf", mimeType: "application/pdf", size: 100, uploadedAt: new Date().toISOString() }
  ]
};

beforeEach(() => {
  global.fetch = jest.fn((input, init) => {
    const url = String(input);
    let body: unknown = {};
    if (url.endsWith("/api/profile")) body = profile;
    if (url.endsWith("/api/resumes")) body = [resume];
    if (url.endsWith("/versions")) body = { ...resume, currentVersionId: "version-3", originalName: "replacement.pdf" };
    if (url.endsWith("/api/resumes")) body = [resume];
    if (init?.method === "DELETE") body = {};
    return Promise.resolve({ ok: true, json: () => Promise.resolve(body) } as Response);
  });
});

it("renders profile and resume sections", async () => {
  render(<App />);
  expect(await screen.findByDisplayValue("Demo User")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Resume library" })).toBeInTheDocument();
  expect(screen.getByLabelText("Resume file")).toBeInTheDocument();
});

it("shows saved resume versions and submits replacement through the version endpoint", async () => {
  render(<App />);
  // The AI feedback picker (US-13) also lists the file name, so look in the resume library entry.
  expect(await screen.findByText("resume-v2.pdf", { selector: "strong" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Download" })).toHaveAttribute("href", "/api/resumes/resume-1/versions/version-2/content");
  expect(screen.getByRole("link", { name: "View PDF" })).toHaveAttribute("href", "/api/resumes/resume-1/versions/version-2/content?view=1");
  expect(screen.getByText("2 saved versions")).toBeInTheDocument();

  const replacement = new File(["new resume"], "replacement.pdf", { type: "application/pdf" });
  fireEvent.change(screen.getByLabelText("Replace resume-v2.pdf"), { target: { files: [replacement] } });
  expect(await screen.findByText(/Earlier versions remain available/)).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith("/api/resumes/resume-1/versions", expect.objectContaining({ method: "POST", body: expect.any(FormData) }));
});


