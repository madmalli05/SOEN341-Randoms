import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ResumeFeedback } from "./ResumeFeedback";
import { describeRedactions } from "./feedbackApi";

// US-13 UI acceptance (AT-US13-1/2) with a mocked API; no real provider, key or resume is used.
const resume = (id: string, name: string, versionId = `${id}-v1`) =>
  ({ id, currentVersionId: versionId, originalName: name, mimeType: "application/pdf", size: 10, uploadedAt: "", versions: [] });
const first = resume("resume-1", "first.pdf");
const second = resume("resume-2", "second.pdf");
const preview = {
  text: "[name removed]\nBuilt a scheduling tool used by 40 students.", digest: "a".repeat(64), truncated: false, provider: "Google Gemini",
  removed: { names: 1, emails: 1, phones: 1, links: 0, postalCodes: 0, addresses: 0 }
};
const feedback = {
  strengths: [{ point: "You show measurable reach.", evidence: "used by 40 students" }],
  improvements: [{ section: "Experience", issue: "The tool's purpose is vague.", suggestion: "Say who used it and why.", evidence: "Built a scheduling tool" }],
  aiGenerated: true, model: "test-model", generatedAt: "2026-11-13T15:00:00.000Z",
  notice: "AI-generated feedback. It can be wrong or incomplete; review it before changing your resume."
};
const reply = (body: unknown, status = 200) => Promise.resolve({ ok: status >= 200 && status < 300, status, json: async () => body } as Response);
const calls = (suffix: string) => fetchMock.mock.calls.filter(([url]) => String(url).endsWith(suffix));

let fetchMock: jest.Mock;
let feedbackReply: () => Promise<Response>;

beforeEach(() => {
  feedbackReply = () => reply(feedback);
  fetchMock = jest.fn((url: string) => {
    if (url.endsWith("/ai-preview")) return reply(preview);
    if (url.endsWith("/ai-feedback")) return feedbackReply();
    throw new Error("Unexpected URL " + url);
  });
  global.fetch = fetchMock;
});

const choosePreview = async (name = first.id) => {
  fireEvent.change(screen.getByLabelText("Resume"), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: "Show what will be sent" }));
  return screen.findByLabelText("Text that will be sent");
};

it("AT-US13-1: shows the redacted text, needs consent, then shows labelled AI feedback", async () => {
  render(<ResumeFeedback resumes={[first, second]} />);
  expect(screen.getByRole("button", { name: "Show what will be sent" })).toBeDisabled();
  expect(await choosePreview()).toHaveTextContent("Built a scheduling tool used by 40 students.");
  expect(screen.getByText(/Removed before sending: 1 name, 1 email and 1 phone number\./)).toBeInTheDocument();
  expect(calls("/ai-preview")[0][0]).toBe("/api/resumes/resume-1/versions/resume-1-v1/ai-preview");

  const send = screen.getByRole("button", { name: "Get AI feedback" });
  expect(send).toBeDisabled();
  fireEvent.change(screen.getByLabelText("Target role (optional)"), { target: { value: "  Junior developer " } });
  fireEvent.click(screen.getByLabelText(/Send this text and my target role to Google Gemini/));
  fireEvent.click(send);

  expect(await screen.findByText("AI-generated")).toBeInTheDocument();
  expect(screen.getByText(/It can be wrong or incomplete/)).toBeInTheDocument();
  expect(screen.getByText("The tool's purpose is vague.")).toBeInTheDocument();
  expect(screen.getByText("You show measurable reach.")).toBeInTheDocument();
  expect(JSON.parse(calls("/ai-feedback")[0][1].body)).toEqual({ consent: true, digest: preview.digest, targetRole: "Junior developer" });

  fireEvent.click(screen.getByRole("button", { name: "Dismiss feedback" }));
  expect(screen.queryByText("AI-generated")).not.toBeInTheDocument();
});

it("AT-US13-2: shows a recoverable error when the provider fails", async () => {
  feedbackReply = () => reply({ error: "AI resume feedback is busy right now. Try again shortly." }, 429);
  render(<ResumeFeedback resumes={[first]} />);
  await choosePreview();
  fireEvent.click(screen.getByLabelText(/Send this text to Google Gemini/));
  fireEvent.click(screen.getByRole("button", { name: "Get AI feedback" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("busy right now");
  expect(screen.queryByText("AI-generated")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Get AI feedback" })).toBeEnabled();
});

it("shows why an unreadable resume cannot be previewed and never asks for feedback", async () => {
  fetchMock.mockImplementation(() => reply({ error: "We couldn't read the text in this resume." }, 422));
  render(<ResumeFeedback resumes={[first]} />);
  fireEvent.change(screen.getByLabelText("Resume"), { target: { value: first.id } });
  fireEvent.click(screen.getByRole("button", { name: "Show what will be sent" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("couldn't read");
  expect(screen.queryByRole("button", { name: "Get AI feedback" })).not.toBeInTheDocument();
  expect(calls("/ai-feedback")).toHaveLength(0);
});

it("drops a late reply after the user switches to another resume", async () => {
  let resolveFeedback!: (response: Response) => void;
  feedbackReply = () => new Promise(resolve => { resolveFeedback = resolve; });
  render(<ResumeFeedback resumes={[first, second]} />);
  await choosePreview();
  fireEvent.click(screen.getByLabelText(/Send this text to Google Gemini/));
  fireEvent.click(screen.getByRole("button", { name: "Get AI feedback" }));
  await waitFor(() => expect(calls("/ai-feedback")).toHaveLength(1));

  fireEvent.change(screen.getByLabelText("Resume"), { target: { value: second.id } });
  await act(async () => { resolveFeedback({ ok: true, status: 200, json: async () => feedback } as Response); });
  expect(screen.queryByText("AI-generated")).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Text that will be sent")).not.toBeInTheDocument();
});

it("clears the preview and consent when the resume is replaced with a new version", async () => {
  const { rerender } = render(<ResumeFeedback resumes={[first]} />);
  await choosePreview();
  fireEvent.click(screen.getByLabelText(/Send this text to Google Gemini/));
  rerender(<ResumeFeedback resumes={[resume("resume-1", "first.pdf", "resume-1-v2")]} />);
  expect(screen.queryByLabelText("Text that will be sent")).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Show what will be sent" })).toBeEnabled();
});

it("asks for a resume first when the library is empty", () => {
  render(<ResumeFeedback resumes={[]} />);
  expect(screen.getByText("Upload a resume to get AI feedback.")).toBeInTheDocument();
  expect(fetchMock).not.toHaveBeenCalled();
});

it("describes what was removed in plain English", () => {
  expect(describeRedactions({ names: 0, emails: 0, phones: 0, links: 0, postalCodes: 0, addresses: 0 })).toBe("");
  expect(describeRedactions({ names: 2, emails: 0, phones: 0, links: 0, postalCodes: 0, addresses: 0 })).toBe("2 names");
  expect(describeRedactions({ names: 1, emails: 1, phones: 0, links: 2, postalCodes: 1, addresses: 1 }))
    .toBe("1 name, 1 email, 2 links, 1 street address and 1 postal code");
});
