import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";

// Synthetic fixtures only. Jobs are real rows in the test database.
const PASSWORD = "Demo-password-123";
const JOB_OPEN = "50000000-0000-4000-8000-000000000001";
const JOB_CLOSED = "50000000-0000-4000-8000-000000000002";
const JOB_MISSING = "50000000-0000-4000-8000-000000000099";
const pdf = (text: string) => Buffer.from(`%PDF-1.4 ${text}`);
type Agent = ReturnType<typeof request.agent>;

let dataDirectory: string;
let app: ReturnType<typeof createApp>;
let candidate: Agent;
let recruiter: Agent;

const register = async (agent: Agent, fullName: string, email: string) =>
  (await agent.post("/api/auth/register").send({ fullName, email, password: PASSWORD }).expect(201)).body as { id: string };

const login = async (target: ReturnType<typeof createApp>, email: string) => {
  const agent = request.agent(target);
  await agent.post("/api/auth/login").send({ email, password: PASSWORD }).expect(200);
  return agent;
};

const uploadResume = async (agent: Agent, name = "resume-v1.pdf") =>
  (await agent.post("/api/resumes").attach("resume", pdf(name), { filename: name, contentType: "application/pdf" }).expect(201)).body as { id: string; currentVersionId: string };

const apply = (agent: Agent, jobId: string, resume: { id: string; currentVersionId: string }) =>
  agent.post(`/api/jobs/${jobId}/applications`).send({ resumeId: resume.id, resumeVersionId: resume.currentVersionId });

beforeEach(async () => {
  dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-applications-test-"));
  app = createApp({ dataDirectory });
  const db = database();

  // Public signup always creates job seekers, so promote this synthetic account the way a seed/admin would.
  const recruiterAccount = await register(request.agent(app), "Demo Recruiter", "recruiter@example.com");
  await db.query(`UPDATE "User" SET role = 'recruiter', "companyName" = 'Example Labs' WHERE id = $1`, [recruiterAccount.id]);
  for (const [id, title, status] of [[JOB_OPEN, "QA Intern", "active"], [JOB_CLOSED, "Closed Role", "closed"]]) {
    await db.query(
      `INSERT INTO "Job" (id, "ownerId", title, "companyName", location, category, description, status, "createdAt", "updatedAt")
       VALUES ($1, $2, $3, 'Example Labs', 'Montreal, QC', 'Software', 'Synthetic posting.', $4, NOW(), NOW())`,
      [id, recruiterAccount.id, title, status]
    );
  }
  recruiter = await login(app, "recruiter@example.com");
  candidate = request.agent(app);
  await register(candidate, "Demo Candidate", "candidate@example.com");
});

afterEach(() => rmSync(dataDirectory, { recursive: true, force: true }));

describe("application submission", () => {
  it("submits with an owned resume version and returns a confirmation with the application id", async () => {
    const resume = await uploadResume(candidate);
    const response = await apply(candidate, JOB_OPEN, resume).expect(201);

    expect(response.body).toMatchObject({ status: "Applied" });
    expect(response.body.confirmation).toContain(response.body.id);

    const list = (await candidate.get("/api/applications").expect(200)).body;
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({
      id: response.body.id, jobId: JOB_OPEN, jobTitle: "QA Intern", companyName: "Example Labs",
      candidateName: "Demo Candidate", status: "Applied",
      resume: { resumeId: resume.id, versionId: resume.currentVersionId, originalName: "resume-v1.pdf" }
    });
    expect(list[0].history).toEqual([expect.objectContaining({ status: "Applied" })]);
  });

  it("rejects a duplicate application to the same job and keeps only one", async () => {
    const resume = await uploadResume(candidate);
    const first = await apply(candidate, JOB_OPEN, resume).expect(201);
    const second = await apply(candidate, JOB_OPEN, resume).expect(409);

    expect(second.body.applicationId).toBe(first.body.id);
    expect((await candidate.get("/api/applications")).body).toHaveLength(1);
  });

  it("rejects closed jobs, unknown jobs and invalid requests", async () => {
    const resume = await uploadResume(candidate);
    await apply(candidate, JOB_CLOSED, resume).expect(404);
    await apply(candidate, JOB_MISSING, resume).expect(404);
    await apply(candidate, "not-a-job-id", resume).expect(404);
    await candidate.post(`/api/jobs/${JOB_OPEN}/applications`).send({}).expect(400);
    await candidate.post(`/api/jobs/${JOB_OPEN}/applications`).send({ resumeId: resume.id, resumeVersionId: JOB_MISSING }).expect(404);
    await candidate.post(`/api/jobs/${JOB_OPEN}/applications`).send({ resumeId: resume.id, resumeVersionId: resume.currentVersionId, extra: true }).expect(400);
    expect((await candidate.get("/api/applications")).body).toHaveLength(0);
  });

  it("does not let a candidate apply with someone else's resume version", async () => {
    const stranger = request.agent(app);
    await register(stranger, "Other Candidate", "other@example.com");
    const otherResume = await uploadResume(stranger, "not-mine.pdf");
    await apply(candidate, JOB_OPEN, otherResume).expect(404);
  });

  it("does not let recruiters apply", async () => {
    const resume = await uploadResume(candidate);
    await apply(recruiter, JOB_OPEN, resume).expect(403);
  });

  it("requires login", async () => {
    await request(app).get("/api/applications").expect(401);
    await request(app).post(`/api/jobs/${JOB_OPEN}/applications`).send({ resumeId: JOB_MISSING, resumeVersionId: JOB_MISSING }).expect(401);
  });
});

describe("application ownership", () => {
  it("shows candidates only their own applications", async () => {
    const id = (await apply(candidate, JOB_OPEN, await uploadResume(candidate)).expect(201)).body.id;
    const stranger = request.agent(app);
    await register(stranger, "Other Candidate", "other@example.com");

    expect((await stranger.get("/api/applications")).body).toHaveLength(0);
    await stranger.get(`/api/applications/${id}`).expect(404);
    await candidate.get(`/api/applications/${id}`).expect(200);
    await recruiter.get(`/api/applications/${id}`).expect(200);
    await candidate.get("/api/applications/not-an-id").expect(404);
  });
});

describe("application status", () => {
  let applicationId: string;
  beforeEach(async () => {
    applicationId = (await apply(candidate, JOB_OPEN, await uploadResume(candidate)).expect(201)).body.id;
  });

  it("lets the job's recruiter change status and records the history", async () => {
    await recruiter.patch(`/api/applications/${applicationId}/status`).send({ status: "Under Review" }).expect(200);
    const updated = (await recruiter.patch(`/api/applications/${applicationId}/status`).send({ status: "Interview" }).expect(200)).body;

    expect(updated.status).toBe("Interview");
    expect(updated.history.map((entry: { status: string }) => entry.status)).toEqual(["Applied", "Under Review", "Interview"]);
    expect((await candidate.get(`/api/applications/${applicationId}`)).body.status).toBe("Interview");
  });

  // Sprint 4 (Soudabeh): the status change and its candidate notice commit together or not at all.
  it("rolls back a status change when its candidate notice cannot be written", async () => {
    await database().query(`CREATE OR REPLACE FUNCTION fail_status_notice() RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'simulated notification failure'; END; $$ LANGUAGE plpgsql`);
    await database().query(`CREATE TRIGGER fail_status_notice BEFORE INSERT ON "Notification" FOR EACH ROW WHEN (NEW.type = 'status_changed') EXECUTE FUNCTION fail_status_notice()`);
    try {
      await recruiter.patch(`/api/applications/${applicationId}/status`).send({ status: "Under Review" }).expect(500);
      const current = (await candidate.get(`/api/applications/${applicationId}`).expect(200)).body;
      expect(current.status).toBe("Applied");
      expect(current.history.map((entry: { status: string }) => entry.status)).toEqual(["Applied"]);
    } finally {
      await database().query(`DROP TRIGGER IF EXISTS fail_status_notice ON "Notification"`);
      await database().query(`DROP FUNCTION IF EXISTS fail_status_notice()`);
    }
  });

  it("accepts exactly the five allowed statuses", async () => {
    for (const status of ["Under Review", "Interview", "Offered", "Rejected", "Applied"]) {
      await recruiter.patch(`/api/applications/${applicationId}/status`).send({ status }).expect(200);
    }
    for (const status of ["Hired", "applied", "", "Under review"]) {
      await recruiter.patch(`/api/applications/${applicationId}/status`).send({ status }).expect(400);
    }
    await recruiter.patch(`/api/applications/${applicationId}/status`).send({ status: "Applied" }).expect(409);
  });

  it("does not let candidates or other users change recruiter decisions", async () => {
    await candidate.patch(`/api/applications/${applicationId}/status`).send({ status: "Offered" }).expect(403);
    const stranger = request.agent(app);
    await register(stranger, "Other User", "other@example.com");
    await stranger.patch(`/api/applications/${applicationId}/status`).send({ status: "Offered" }).expect(404);

    const current = (await candidate.get(`/api/applications/${applicationId}`)).body;
    expect(current.status).toBe("Applied");
    expect(current.history).toHaveLength(1);
  });
});

describe("persistence and resume versions", () => {
  it("keeps applications and status history after a server restart", async () => {
    const id = (await apply(candidate, JOB_OPEN, await uploadResume(candidate)).expect(201)).body.id;
    await recruiter.patch(`/api/applications/${id}/status`).send({ status: "Under Review" }).expect(200);

    const restarted = createApp({ dataDirectory });
    const again = await login(restarted, "candidate@example.com");
    const list = (await again.get("/api/applications").expect(200)).body;

    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ id, status: "Under Review" });
    expect(list[0].history).toHaveLength(2);
  });

  it("keeps the originally submitted resume version after the resume is replaced or removed", async () => {
    const resume = await uploadResume(candidate, "original.pdf");
    const id = (await apply(candidate, JOB_OPEN, resume).expect(201)).body.id;

    const replaced = (await candidate.post(`/api/resumes/${resume.id}/versions`)
      .attach("resume", pdf("new"), { filename: "replacement.pdf", contentType: "application/pdf" }).expect(200)).body;
    expect(replaced.currentVersionId).not.toBe(resume.currentVersionId);

    const afterReplace = (await candidate.get(`/api/applications/${id}`)).body;
    expect(afterReplace.resume).toMatchObject({ versionId: resume.currentVersionId, originalName: "original.pdf" });

    await candidate.delete(`/api/resumes/${resume.id}`).expect(204);
    const afterRemove = (await recruiter.get(`/api/applications/${id}`)).body;
    expect(afterRemove.resume).toMatchObject({ versionId: resume.currentVersionId, originalName: "original.pdf" });
  });

  it("does not allow applying with a removed resume", async () => {
    const resume = await uploadResume(candidate);
    await candidate.delete(`/api/resumes/${resume.id}`).expect(204);
    await apply(candidate, JOB_OPEN, resume).expect(404);
  });
});
