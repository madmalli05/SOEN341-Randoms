import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createDatabase, database } from "../src/database.js";
import { localDate } from "../src/repositories/jobs.js";

// Sprint 3 #91: recruiter posting lifecycle, deadlines and authorization. Synthetic fixtures only.
const PASSWORD = "Demo-password-123";
type App = ReturnType<typeof createApp>;
type Agent = ReturnType<typeof request.agent>;

let dataDirectory: string;
let clock: Date;
let app: App;

const posting = (overrides: Record<string, unknown> = {}) => ({
  title: "Platform Engineer",
  description: "Maintain the hiring platform with a small, friendly team.",
  location: "Montreal, QC",
  category: "Engineering",
  workplaceType: "Remote",
  deadline: "2026-11-20",
  ...overrides
});

const register = async (target: App, email: string) => {
  const agent = request.agent(target);
  const body = (await agent.post("/api/auth/register").send({ fullName: "Synthetic User", email, password: PASSWORD }).expect(201)).body as { id: string };
  return { agent, id: body.id };
};
const recruiter = async (target: App, email: string, company = "Example Labs") => {
  const account = await register(target, email);
  await database().query(`UPDATE "User" SET role = 'recruiter', "companyName" = $2 WHERE id = $1`, [account.id, company]);
  return account.agent;
};
const login = async (target: App, email: string) => {
  const agent = request.agent(target);
  await agent.post("/api/auth/login").send({ email, password: PASSWORD }).expect(200);
  return agent;
};
const candidateWithResume = async (target: App, email = "candidate@example.com") => {
  const { agent } = await register(target, email);
  const resume = (await agent.post("/api/resumes")
    .attach("resume", Buffer.from("%PDF-1.4 synthetic"), { filename: "resume.pdf", contentType: "application/pdf" })
    .expect(201)).body as { id: string; currentVersionId: string };
  return { agent, apply: (jobId: string) => agent.post(`/api/jobs/${jobId}/applications`).send({ resumeId: resume.id, resumeVersionId: resume.currentVersionId }) };
};

beforeEach(() => {
  dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-lifecycle-"));
  clock = new Date("2026-11-13T15:00:00Z");
  app = createApp({ dataDirectory, now: () => clock });
});
afterEach(() => rmSync(dataDirectory, { recursive: true, force: true }));

describe("creating and editing postings", () => {
  it("requires a deadline and names every invalid field", async () => {
    const owner = await recruiter(app, "owner@example.com");
    const missing = await owner.post("/api/recruiter/jobs").send({ ...posting(), deadline: undefined }).expect(400);
    expect(missing.body.fields).toEqual({ deadline: expect.stringContaining("Deadline") });

    const several = await owner.post("/api/recruiter/jobs").send(posting({ title: "x", location: "", deadline: "2026-02-30" })).expect(400);
    expect(Object.keys(several.body.fields).sort()).toEqual(["deadline", "location", "title"]);
    expect(several.body.error).toContain("Title must be 2–120 characters.");

    await owner.post("/api/recruiter/jobs").send(posting({ deadline: "2026-11-12" })).expect(400); // yesterday in Montreal
    await owner.post("/api/recruiter/jobs").send(posting({ deadline: "2027-12-01" })).expect(400); // more than a year ahead
    await owner.post("/api/recruiter/jobs").send(posting({ salary: 100 })).expect(400);
    expect((await owner.get("/api/recruiter/jobs").expect(200)).body).toEqual([]);

    const created = await owner.post("/api/recruiter/jobs").send(posting({ deadline: "2026-11-13" })).expect(201); // today is allowed
    expect(created.body).toMatchObject({ ...posting({ deadline: "2026-11-13" }), status: "active", acceptingApplications: true, companyName: "Example Labs" });
  });

  it("lets only the owner edit; other recruiters get 404 and job seekers 403, without changes", async () => {
    const owner = await recruiter(app, "owner@example.com");
    const other = await recruiter(app, "other@example.com", "Other Co");
    const { agent: seeker } = await register(app, "seeker@example.com");
    const { id } = (await owner.post("/api/recruiter/jobs").send(posting()).expect(201)).body;

    const otherAttempt = await other.patch(`/api/recruiter/jobs/${id}`).send({ title: "Hijacked title" }).expect(404);
    expect(JSON.stringify(otherAttempt.body)).not.toContain("Platform Engineer");
    await other.get(`/api/recruiter/jobs/${id}/applications`).expect(404);
    await other.delete(`/api/recruiter/jobs/${id}`).expect(404);
    await seeker.patch(`/api/recruiter/jobs/${id}`).send({ title: "Hijacked title" }).expect(403);

    const edited = await owner.patch(`/api/recruiter/jobs/${id}`).send({ title: "Senior Platform Engineer", deadline: "2026-12-15" }).expect(200);
    expect(edited.body).toMatchObject({ title: "Senior Platform Engineer", deadline: "2026-12-15", description: posting().description });
    const publicDetail = await request(app).get(`/api/jobs/${id}`).expect(200);
    expect(publicDetail.body).toMatchObject({ title: "Senior Platform Engineer", deadline: "2026-12-15" });
    expect(publicDetail.body).not.toHaveProperty("ownerId");

    const invalid = await owner.patch(`/api/recruiter/jobs/${id}`).send({ deadline: "2026-11-01", title: "y" }).expect(400);
    expect(Object.keys(invalid.body.fields).sort()).toEqual(["deadline", "title"]);
    await owner.patch(`/api/recruiter/jobs/${id}`).send({}).expect(400);
  });
});

describe("status lifecycle", () => {
  it("closing hides the posting, rejects applications and keeps existing ones; reopening restores it", async () => {
    const owner = await recruiter(app, "owner@example.com");
    const { id } = (await owner.post("/api/recruiter/jobs").send(posting()).expect(201)).body;
    const first = await candidateWithResume(app, "first@example.com");
    const second = await candidateWithResume(app, "second@example.com");
    await first.apply(id).expect(201);

    const closed = await owner.patch(`/api/recruiter/jobs/${id}`).send({ status: "closed" }).expect(200);
    expect(closed.body).toMatchObject({ status: "closed", acceptingApplications: false, applicantCount: 1 });
    expect((await request(app).get("/api/jobs").expect(200)).body.jobs).toEqual([]);
    await request(app).get(`/api/jobs/${id}`).expect(404);
    await second.apply(id).expect(404);
    expect((await owner.get(`/api/recruiter/jobs/${id}/applications`).expect(200)).body).toHaveLength(1);
    expect((await first.agent.get("/api/applications").expect(200)).body).toEqual([expect.objectContaining({ jobId: id, status: "Applied" })]);

    await owner.patch(`/api/recruiter/jobs/${id}`).send({ status: "active" }).expect(200);
    expect((await request(app).get("/api/jobs").expect(200)).body.jobs).toEqual([expect.objectContaining({ id, acceptingApplications: true })]);
    await second.apply(id).expect(201);
  });

  it("blocks destructive delete when applications exist and allows it otherwise", async () => {
    const owner = await recruiter(app, "owner@example.com");
    const withApplicant = (await owner.post("/api/recruiter/jobs").send(posting()).expect(201)).body.id;
    const empty = (await owner.post("/api/recruiter/jobs").send(posting({ title: "Empty role" })).expect(201)).body.id;
    await (await candidateWithResume(app)).apply(withApplicant).expect(201);

    const conflict = await owner.delete(`/api/recruiter/jobs/${withApplicant}`).expect(409);
    expect(conflict.body.error).toMatch(/Close it/);
    expect((await owner.get(`/api/recruiter/jobs/${withApplicant}/applications`).expect(200)).body).toHaveLength(1);
    await owner.delete(`/api/recruiter/jobs/${empty}`).expect(204);
    expect((await owner.get("/api/recruiter/jobs").expect(200)).body.map((job: { id: string }) => job.id)).toEqual([withApplicant]);
  });
});

describe("application deadlines (Montreal calendar dates)", () => {
  it("accepts applications through the end of the deadline day in Montreal, then stops", async () => {
    const owner = await recruiter(app, "owner@example.com");
    const { id } = (await owner.post("/api/recruiter/jobs").send(posting({ deadline: "2026-11-20" })).expect(201)).body;
    const early = await candidateWithResume(app, "early@example.com");
    const late = await candidateWithResume(app, "late@example.com");

    clock = new Date("2026-11-21T04:59:00Z"); // 23:59 EST on Nov 20 in Montreal
    expect((await request(app).get(`/api/jobs/${id}`).expect(200)).body.acceptingApplications).toBe(true);
    await early.apply(id).expect(201);

    clock = new Date("2026-11-21T05:01:00Z"); // 00:01 EST on Nov 21
    await request(app).get(`/api/jobs/${id}`).expect(404);
    expect((await request(app).get("/api/jobs").expect(200)).body.jobs).toEqual([]);
    await late.apply(id).expect(404);
    const owned = (await owner.get("/api/recruiter/jobs").expect(200)).body;
    expect(owned).toEqual([expect.objectContaining({ id, status: "active", acceptingApplications: false, deadline: "2026-11-20", applicantCount: 1 })]);
  });

  it("follows daylight saving time at the deadline boundary", async () => {
    clock = new Date("2026-03-01T15:00:00Z");
    const owner = await recruiter(app, "owner@example.com");
    // Clocks spring forward in Montreal on 2026-03-08, so the 8th ends at 04:00 UTC (EDT, UTC-4), not 05:00.
    const { id } = (await owner.post("/api/recruiter/jobs").send(posting({ deadline: "2026-03-08" })).expect(201)).body;
    clock = new Date("2026-03-09T03:59:00Z");
    await request(app).get(`/api/jobs/${id}`).expect(200);
    clock = new Date("2026-03-09T04:01:00Z");
    await request(app).get(`/api/jobs/${id}`).expect(404);
  });

  it("refuses to reopen a posting whose deadline passed unless a new deadline is set", async () => {
    const owner = await recruiter(app, "owner@example.com");
    const { id } = (await owner.post("/api/recruiter/jobs").send(posting({ deadline: "2026-11-20" })).expect(201)).body;
    await owner.patch(`/api/recruiter/jobs/${id}`).send({ status: "closed" }).expect(200);
    clock = new Date("2026-11-25T15:00:00Z");

    const refused = await owner.patch(`/api/recruiter/jobs/${id}`).send({ status: "active" }).expect(409);
    expect(refused.body.code).toBe("deadline_passed");
    const reopened = await owner.patch(`/api/recruiter/jobs/${id}`).send({ status: "active", deadline: "2026-12-05" }).expect(200);
    expect(reopened.body).toMatchObject({ status: "active", deadline: "2026-12-05", acceptingApplications: true });
    // Editing other fields of a past-deadline posting keeps its old deadline untouched.
    await owner.patch(`/api/recruiter/jobs/${id}`).send({ status: "closed" }).expect(200);
    clock = new Date("2026-12-10T15:00:00Z");
    expect((await owner.patch(`/api/recruiter/jobs/${id}`).send({ title: "Renamed" }).expect(200)).body.deadline).toBe("2026-12-05");
  });

  it("keeps postings created before Sprint 3 (no deadline) open", async () => {
    const owner = await recruiter(app, "owner@example.com");
    const { id } = (await owner.post("/api/recruiter/jobs").send(posting()).expect(201)).body;
    await database().query(`UPDATE "Job" SET deadline = NULL WHERE id = $1`, [id]);
    clock = new Date("2027-06-01T15:00:00Z");
    const detail = (await request(app).get(`/api/jobs/${id}`).expect(200)).body;
    expect(detail.acceptingApplications).toBe(true);
    expect(detail).not.toHaveProperty("deadline");
  });
});

describe("persistence and failures", () => {
  it("keeps postings, deadlines and status after a server restart", async () => {
    const owner = await recruiter(app, "owner@example.com");
    const { id } = (await owner.post("/api/recruiter/jobs").send(posting()).expect(201)).body;
    await owner.patch(`/api/recruiter/jobs/${id}`).send({ status: "closed" }).expect(200);

    const restarted = createApp({ dataDirectory, now: () => clock });
    const again = await login(restarted, "owner@example.com");
    expect((await again.get("/api/recruiter/jobs").expect(200)).body).toEqual([
      expect.objectContaining({ id, status: "closed", deadline: "2026-11-20", title: "Platform Engineer" })
    ]);
  });

  it("returns a generic 500 without internals when the database is unreachable", async () => {
    const unreachable = createDatabase("postgresql://careerconnect:none@127.0.0.1:1/unreachable_test");
    const errors = jest.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      const response = await request(createApp({ db: unreachable, dataDirectory })).get("/api/jobs").expect(500);
      expect(response.body).toEqual({ error: "Something went wrong. Please try again." });
    } finally {
      errors.mockRestore();
      await unreachable.end();
    }
  });

  it("returns UTC timestamps that do not depend on the server process time zone", async () => {
    const previous = process.env.TZ;
    process.env.TZ = "America/Toronto"; // pg would otherwise read timestamp(3) columns as local time
    try {
      const owner = await recruiter(app, "tz-owner@example.com");
      const before = Date.now();
      const created = (await owner.post("/api/recruiter/jobs").send(posting()).expect(201)).body;
      expect(created.createdAt).toMatch(/Z$/);
      expect(Math.abs(Date.parse(created.createdAt) - before)).toBeLessThan(60_000);
      const listed = (await request(app).get(`/api/jobs/${created.id}`).expect(200)).body;
      expect(listed.createdAt).toBe(created.createdAt);
    } finally {
      if (previous === undefined) delete process.env.TZ; else process.env.TZ = previous;
    }
  });

  it("formats deadlines independently of the server's own time zone", () => {
    expect(localDate(new Date("2026-11-21T04:59:00Z"))).toBe("2026-11-20");
    expect(localDate(new Date("2026-11-21T05:00:00Z"))).toBe("2026-11-21");
  });
});
