import request from "supertest";
import { createApp } from "../src/app.js";


let agent: ReturnType<typeof request.agent>;

beforeEach(async () => {
  agent = request.agent(createApp());
  await agent.post("/api/auth/register").send({ fullName: "Demo Job Seeker", email: "demo@example.com", password: "Demo-password-123" }).expect(201);
});

describe("profile API", () => {
  it("returns the current profile", async () => {
    const response = await agent.get("/api/profile");
    expect(response.status).toBe(200);
    expect(response.body.fullName).toBe("Demo Job Seeker");
  });

  it("updates a valid profile", async () => {
    const response = await agent.put("/api/profile").send({
      fullName: "Ahmad Malli",
      headline: "Computer Engineering Student",
      location: "Montreal, QC",
      skills: ["TypeScript", "GitHub"]
    });
    expect(response.status).toBe(200);
    expect(response.body.skills).toEqual(["TypeScript", "GitHub"]);
  });

  it("rejects an invalid profile", async () => {
    const response = await agent.put("/api/profile").send({
      fullName: "A",
      headline: "",
      location: "",
      skills: []
    });
    expect(response.status).toBe(400);
  });
});

describe("resume API", () => {
  it("uploads, lists, and deletes a PDF resume", async () => {
    const upload = await agent
      .post("/api/resumes")
      .attach("resume", Buffer.from("synthetic resume"), {
        filename: "demo-resume.pdf",
        contentType: "application/pdf"
      });
    expect(upload.status).toBe(201);
    expect(upload.body.originalName).toBe("demo-resume.pdf");

    const list = await agent.get("/api/resumes");
    expect(list.body).toHaveLength(1);

    const remove = await agent.delete(`/api/resumes/${upload.body.id}`);
    expect(remove.status).toBe(204);
    expect((await agent.get("/api/resumes")).body).toHaveLength(0);
  });

  it("rejects unsupported file types", async () => {
    const response = await agent
      .post("/api/resumes")
      .attach("resume", Buffer.from("not a resume"), {
        filename: "notes.txt",
        contentType: "text/plain"
      });
    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/PDF and DOCX/);
  });
});

