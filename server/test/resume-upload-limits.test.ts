import request from "supertest";
import { createApp } from "../src/app.js";


// Regression tests added during Sprint 1 QA (David Ungureanu).
// They cover acceptance behaviour of US-03/US-04 that the original suite did not test:
// the DOCX type, the 5 MB size boundary, a missing file, an unknown resume id,
// and profile validation edge cases. All data is synthetic.

let agent: ReturnType<typeof request.agent>;
const FIVE_MB = 5 * 1024 * 1024;
const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

beforeEach(async () => {
  agent = request.agent(createApp());
  await agent.post("/api/auth/register").send({ fullName: "Demo Job Seeker", email: "demo@example.com", password: "Demo-password-123" }).expect(201);
});

describe("resume upload limits", () => {
  it("accepts a DOCX resume", async () => {
    const response = await agent
      .post("/api/resumes")
      .attach("resume", Buffer.from("synthetic docx"), {
        filename: "demo-resume.docx",
        contentType: DOCX_TYPE
      });
    expect(response.status).toBe(201);
    expect(response.body.originalName).toBe("demo-resume.docx");
    expect(response.body.mimeType).toBe(DOCX_TYPE);
  });

  it("accepts a PDF of exactly 5 MB", async () => {
    const response = await agent
      .post("/api/resumes")
      .attach("resume", Buffer.alloc(FIVE_MB), {
        filename: "exactly-5mb.pdf",
        contentType: "application/pdf"
      });
    expect(response.status).toBe(201);
    expect(response.body.size).toBe(FIVE_MB);
  });

  it("rejects a PDF larger than 5 MB and does not list it", async () => {
    const response = await agent
      .post("/api/resumes")
      .attach("resume", Buffer.alloc(FIVE_MB + 1), {
        filename: "too-big.pdf",
        contentType: "application/pdf"
      });
    expect(response.status).toBe(413);
    expect(response.body.error).toBe("Resume must be 5 MB or smaller.");
    expect((await agent.get("/api/resumes")).body).toHaveLength(0);
  });

  it("rejects an upload with no file", async () => {
    const response = await agent.post("/api/resumes");
    expect(response.status).toBe(400);
    expect(response.body.error).toBe("Choose a PDF or DOCX resume.");
  });

  it("returns 404 when deleting an unknown resume", async () => {
    const response = await agent.delete("/api/resumes/does-not-exist");
    expect(response.status).toBe(404);
  });
});

describe("profile validation edge cases", () => {
  const validProfile = {
    fullName: "Synthetic Tester",
    headline: "QA Student",
    location: "Montreal, QC",
    skills: ["Testing"]
  };

  it("rejects a whitespace-only full name", async () => {
    const response = await agent
      .put("/api/profile")
      .send({ ...validProfile, fullName: "   " });
    expect(response.status).toBe(400);
  });

  it("rejects a headline longer than 120 characters", async () => {
    const response = await agent
      .put("/api/profile")
      .send({ ...validProfile, headline: "x".repeat(121) });
    expect(response.status).toBe(400);
  });

  it("keeps the previous profile when an update is rejected", async () => {
    await agent.put("/api/profile").send({ ...validProfile, fullName: "" });
    const profile = await agent.get("/api/profile");
    expect(profile.body.fullName).toBe("Demo Job Seeker");
  });
});

