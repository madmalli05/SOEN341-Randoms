import request from "supertest";
import { createApp } from "../src/app.js";
import { resetDemoData } from "../src/store.js";

const app = createApp();

beforeEach(() => resetDemoData());

describe("profile API", () => {
  it("returns the current profile", async () => {
    const response = await request(app).get("/api/profile");
    expect(response.status).toBe(200);
    expect(response.body.fullName).toBe("Demo Job Seeker");
  });

  it("updates a valid profile", async () => {
    const response = await request(app).put("/api/profile").send({
      fullName: "Ahmad Malli",
      headline: "Computer Engineering Student",
      location: "Montreal, QC",
      skills: ["TypeScript", "GitHub"]
    });
    expect(response.status).toBe(200);
    expect(response.body.skills).toEqual(["TypeScript", "GitHub"]);
  });

  it("rejects an invalid profile", async () => {
    const response = await request(app).put("/api/profile").send({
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
    const upload = await request(app)
      .post("/api/resumes")
      .attach("resume", Buffer.from("synthetic resume"), {
        filename: "demo-resume.pdf",
        contentType: "application/pdf"
      });
    expect(upload.status).toBe(201);
    expect(upload.body.originalName).toBe("demo-resume.pdf");

    const list = await request(app).get("/api/resumes");
    expect(list.body).toHaveLength(1);

    const remove = await request(app).delete(`/api/resumes/${upload.body.id}`);
    expect(remove.status).toBe(204);
    expect((await request(app).get("/api/resumes")).body).toHaveLength(0);
  });

  it("rejects unsupported file types", async () => {
    const response = await request(app)
      .post("/api/resumes")
      .attach("resume", Buffer.from("not a resume"), {
        filename: "notes.txt",
        contentType: "text/plain"
      });
    expect(response.status).toBe(400);
    expect(response.body.error).toMatch(/PDF and DOCX/);
  });
});
