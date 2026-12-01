import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";

// Sprint 4 (Haroune): professional profile for recruiter accounts. Synthetic accounts only.
const PASSWORD = "Demo-password-123";
type Agent = ReturnType<typeof request.agent>;

describe("recruiter professional profile", () => {
  let dataDirectory: string;
  let app: ReturnType<typeof createApp>;

  const register = async (agent: Agent, email: string, fullName: string) =>
    agent.post("/api/auth/register").send({ fullName, email, password: PASSWORD }).expect(201);
  // Accounts are created through public registration (always job seeker), then an operator assigns the recruiter role.
  const makeRecruiter = async (email: string, companyName: string) => {
    const agent = request.agent(app);
    await register(agent, email, "Demo Recruiter");
    await database().query(`UPDATE "User" SET role = 'recruiter', "companyName" = $2 WHERE email = $1`, [email, companyName]);
    await agent.post("/api/auth/logout").expect(204);
    await agent.post("/api/auth/login").send({ email, password: PASSWORD }).expect(200);
    return agent;
  };

  beforeEach(() => {
    dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-recruiter-profile-"));
    app = createApp({ dataDirectory });
  });

  afterEach(() => rmSync(dataDirectory, { recursive: true, force: true }));

  it("lets a recruiter read and update the profile, with the company taken from the server-side account", async () => {
    const recruiter = await makeRecruiter("recruiter@example.com", "Example Labs");
    const before = (await recruiter.get("/api/recruiter/profile").expect(200)).body;
    expect(before.companyName).toBe("Example Labs");
    const saved = (await recruiter.put("/api/recruiter/profile")
      .send({ fullName: "Demo Recruiter", headline: "Talent acquisition lead", location: "Montreal, QC" }).expect(200)).body;
    expect(saved).toEqual({ fullName: "Demo Recruiter", headline: "Talent acquisition lead", location: "Montreal, QC", companyName: "Example Labs" });
  });

  it("refuses to accept a company name from the request", async () => {
    const recruiter = await makeRecruiter("recruiter@example.com", "Example Labs");
    const response = await recruiter.put("/api/recruiter/profile")
      .send({ fullName: "Demo Recruiter", headline: "Talent lead", location: "Montreal, QC", companyName: "Another Company" }).expect(400);
    expect(response.body.error).toMatch(/profile fields/);
    expect((await recruiter.get("/api/recruiter/profile").expect(200)).body.companyName).toBe("Example Labs");
  });

  it("keeps the saved profile when an update is invalid", async () => {
    const recruiter = await makeRecruiter("recruiter@example.com", "Example Labs");
    await recruiter.put("/api/recruiter/profile").send({ fullName: "Demo Recruiter", headline: "Talent lead", location: "Montreal, QC" }).expect(200);
    await recruiter.put("/api/recruiter/profile").send({ fullName: "D", headline: "", location: "Montreal, QC" }).expect(400);
    expect((await recruiter.get("/api/recruiter/profile").expect(200)).body.fullName).toBe("Demo Recruiter");
  });

  it("keeps updates after logout, log-in and a server restart", async () => {
    const recruiter = await makeRecruiter("recruiter@example.com", "Example Labs");
    await recruiter.put("/api/recruiter/profile").send({ fullName: "Demo Recruiter", headline: "Talent lead", location: "Toronto, ON" }).expect(200);
    await recruiter.post("/api/auth/logout").expect(204);
    await recruiter.get("/api/recruiter/profile").expect(401);
    await recruiter.post("/api/auth/login").send({ email: "recruiter@example.com", password: PASSWORD }).expect(200);
    expect((await recruiter.get("/api/recruiter/profile").expect(200)).body.location).toBe("Toronto, ON");

    // A new app instance over the same database stands in for a server restart.
    const restarted = createApp({ dataDirectory });
    const afterRestart = request.agent(restarted);
    await afterRestart.post("/api/auth/login").send({ email: "recruiter@example.com", password: PASSWORD }).expect(200);
    expect((await afterRestart.get("/api/recruiter/profile").expect(200)).body).toMatchObject({ headline: "Talent lead", location: "Toronto, ON" });
  });

  it("keeps each recruiter's profile separate from every other account", async () => {
    const first = await makeRecruiter("recruiter@example.com", "Example Labs");
    const second = await makeRecruiter("second@example.com", "Second Co");
    await first.put("/api/recruiter/profile").send({ fullName: "First Recruiter", headline: "Talent lead", location: "Montreal, QC" }).expect(200);
    expect((await second.get("/api/recruiter/profile").expect(200)).body.fullName).toBe("Demo Recruiter");
    expect((await second.get("/api/recruiter/profile").expect(200)).body.companyName).toBe("Second Co");
  });

  it("denies job seekers the recruiter profile, and recruiters the job-seeker profile", async () => {
    const jobSeeker = request.agent(app);
    await register(jobSeeker, "candidate@example.com", "Demo Candidate");
    await jobSeeker.get("/api/recruiter/profile").expect(403);
    await jobSeeker.put("/api/recruiter/profile").send({ fullName: "Demo Candidate", headline: "Student", location: "Montreal, QC" }).expect(403);

    const recruiter = await makeRecruiter("recruiter@example.com", "Example Labs");
    await recruiter.get("/api/profile").expect(403);
  });

  it("requires a session", async () => {
    await request(app).get("/api/recruiter/profile").expect(401);
    await request(app).put("/api/recruiter/profile").send({ fullName: "Demo", headline: "Talent lead", location: "Montreal, QC" }).expect(401);
  });
});
