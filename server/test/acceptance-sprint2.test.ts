/**
 * Sprint 2 integrated acceptance tests (Issue #44).
 *
 * Each describe block executes one GitHub acceptance specification at the API
 * level against the real isolated PostgreSQL test database (see env.ts/setup.ts).
 * "Restart" is exercised by creating a new app instance over the same database
 * and resume-file directory, which is what a server process restart does.
 * UI-only parts of the specifications (rendered states, confirmation message,
 * filter controls) are checked manually and recorded in
 * docs/sprint-2/ACCEPTANCE_RESULTS.md.
 *
 * Deferred future specifications #58-59, #64-67 and #70-75 are intentionally
 * not implemented here (NOT RUN).
 *
 * All accounts, files and postings are synthetic.
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { AuthStore } from "../src/auth.js";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";
import { localDate } from "../src/repositories/jobs.js";

type App = ReturnType<typeof createApp>;
type Agent = ReturnType<typeof request.agent>;
type Resume = { id: string; currentVersionId: string };

const PASSWORD = "Synthetic-pass-123";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const posting = {
  title: "QA Engineer",
  description: "Synthetic posting used by the Sprint 2 acceptance tests.",
  location: "Montreal, QC",
  category: "Engineering",
  workplaceType: "Hybrid",
  // Sprint 3 (#91) requires a deadline; keep it well in the future so these Sprint 2 cases are unaffected.
  deadline: localDate(new Date(Date.now() + 30 * 86_400_000))
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- same raw-body parser as profile-resume.test.ts
const readBytes = (response: any, callback: (error: Error | null, body?: Buffer) => void) => {
  const chunks: Buffer[] = [];
  response.on("data", (chunk: Buffer) => chunks.push(chunk));
  response.on("end", () => callback(null, Buffer.concat(chunks)));
};

let dataDirectory: string;
let app: App;
beforeEach(() => {
  dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-acceptance-"));
  app = createApp({ dataDirectory });
});
afterEach(() => rmSync(dataDirectory, { recursive: true, force: true }));

/** Simulates a server restart: a fresh app over the same database and file storage. */
const restart = () => createApp({ dataDirectory });

const register = async (target: App, email: string, fullName = "Synthetic Candidate") => {
  const agent = request.agent(target);
  const response = await agent.post("/api/auth/register").send({ fullName, email, password: PASSWORD }).expect(201);
  return { agent, user: response.body as { id: string; role: string } };
};
const login = async (target: App, email: string) => {
  const agent = request.agent(target);
  await agent.post("/api/auth/login").send({ email, password: PASSWORD }).expect(200);
  return agent;
};
const registerRecruiter = async (target: App, email: string, companyName: string) => {
  await register(target, email, "Synthetic Recruiter");
  expect(await new AuthStore(database()).assignRoleForSeed(email, "recruiter", companyName)).toBe(true);
  return login(target, email);
};
const upload = async (agent: Agent, name: string, type = "application/pdf", bytes = Buffer.from(`%PDF-1.4 ${name}`)) =>
  (await agent.post("/api/resumes").attach("resume", bytes, { filename: name, contentType: type }).expect(201)).body as Resume;
const content = (agent: Agent, resumeId: string, versionId: string) =>
  agent.get(`/api/resumes/${resumeId}/versions/${versionId}/content`).buffer(true).parse(readBytes);
const createJob = async (recruiter: Agent, overrides: Partial<typeof posting> = {}) =>
  (await recruiter.post("/api/recruiter/jobs").send({ ...posting, ...overrides }).expect(201)).body as { id: string };
const apply = (agent: Agent, jobId: string, resume: Resume) =>
  agent.post(`/api/jobs/${jobId}/applications`).send({ resumeId: resume.id, resumeVersionId: resume.currentVersionId });
const count = async (sql: string, values: unknown[]) =>
  Number((await database().query<{ n: string }>(sql, values)).rows[0].n);
const sessionCookie = (response: { headers: Record<string, unknown> }) =>
  String(([] as unknown[]).concat(response.headers["set-cookie"] ?? [])[0] ?? "").split(";")[0];

describe("AT-US01-1 (#46): register a valid account", () => {
  it("creates one account, stores no plaintext password and allows login after restart", async () => {
    const { user } = await register(app, "new.user@example.com");
    expect(user.role).toBe("job_seeker");
    expect(await count(`SELECT COUNT(*) AS n FROM "User" WHERE email = $1`, ["new.user@example.com"])).toBe(1);
    const stored = (await database().query<{ passwordHash: string; passwordSalt: string }>(
      `SELECT "passwordHash", "passwordSalt" FROM "User" WHERE email = $1`, ["new.user@example.com"])).rows[0];
    expect(stored.passwordHash).not.toContain(PASSWORD);
    expect(stored.passwordSalt.length).toBeGreaterThan(0);
    await login(restart(), "new.user@example.com");
  });
});

describe("AT-US01-2 (#47): reject invalid and duplicate registration", () => {
  it("rejects malformed input and a case-variant duplicate without creating accounts", async () => {
    await register(app, "existing@example.com");
    const agent = request.agent(app);
    await agent.post("/api/auth/register").send({ fullName: "Bad Email", email: "not-an-email", password: PASSWORD }).expect(400);
    await agent.post("/api/auth/register").send({ fullName: "Short Pass", email: "short@example.com", password: "short" }).expect(400);
    await agent.post("/api/auth/register").send({ fullName: "Case Dup", email: "EXISTING@Example.COM", password: PASSWORD }).expect(409);
    expect(await count(`SELECT COUNT(*) AS n FROM "User"`, [])).toBe(1);
  });
});

describe("AT-US02-1 (#48): login, refresh and logout", () => {
  it("keeps the session across requests and revokes it on logout", async () => {
    await register(app, "session@example.com");
    const loginResponse = await request(app).post("/api/auth/login").send({ email: "session@example.com", password: PASSWORD }).expect(200);
    const cookie = sessionCookie(loginResponse);
    expect(cookie).toMatch(/^careerconnect_session=.+/);
    await request(app).get("/api/auth/me").set("Cookie", cookie).expect(200);
    await request(app).get("/api/profile").set("Cookie", cookie).expect(200);
    await request(app).post("/api/auth/logout").set("Cookie", cookie).expect(204);
    await request(app).get("/api/profile").set("Cookie", cookie).expect(401);
    await request(app).get("/api/auth/me").set("Cookie", cookie).expect(401);
  });
});

describe("AT-US02-2 (#49): reject bad credentials and unauthorized access", () => {
  it("uses one generic login error and returns no protected data without a session", async () => {
    await register(app, "known@example.com");
    const wrong = await request(app).post("/api/auth/login").send({ email: "known@example.com", password: "Wrong-password-1" }).expect(401);
    const unknown = await request(app).post("/api/auth/login").send({ email: "nobody@example.com", password: PASSWORD }).expect(401);
    expect(wrong.body.error).toBe(unknown.body.error);
    for (const path of ["/api/profile", "/api/resumes", "/api/applications"]) {
      const response = await request(app).get(path).expect(401);
      expect(Object.keys(response.body)).toEqual(["error"]);
    }
  });
});

describe("AT-US03-1 (#50): save and recover a profile", () => {
  it("keeps the saved profile after a restart", async () => {
    const { agent } = await register(app, "profile.a@example.com");
    const profile = { fullName: "Candidate A", headline: "QA Student", location: "Laval, QC", skills: ["Testing", "SQL"] };
    await agent.put("/api/profile").send(profile).expect(200);
    const again = await login(restart(), "profile.a@example.com");
    expect((await again.get("/api/profile").expect(200)).body).toMatchObject(profile);
  });
});

describe("AT-US03-2 (#51): reject invalid profile and isolate users", () => {
  it("rejects invalid changes without losing data and keeps profiles per account", async () => {
    const { agent: a } = await register(app, "iso.a@example.com");
    const aProfile = { fullName: "Candidate A", headline: "QA Student", location: "Laval, QC", skills: ["Testing"] };
    await a.put("/api/profile").send(aProfile).expect(200);
    await a.put("/api/profile").send({ ...aProfile, fullName: " " }).expect(400);
    expect((await a.get("/api/profile").expect(200)).body).toMatchObject(aProfile);

    const { agent: b } = await register(app, "iso.b@example.com", "Candidate B");
    expect((await b.get("/api/profile").expect(200)).body.fullName).not.toBe("Candidate A");
    await b.put("/api/profile").send({ fullName: "Candidate B", headline: "Designer", location: "Toronto, ON", skills: [] }).expect(200);
    expect((await a.get("/api/profile").expect(200)).body).toMatchObject(aProfile);
  });
});

describe("AT-US04-1 (#52): upload, view, replace and remove an owned resume", () => {
  it("serves the real bytes, applies a replacement, persists across restart and removes it", async () => {
    const { agent } = await register(app, "resume.a@example.com");
    const pdfBytes = Buffer.from("%PDF-1.4 synthetic resume v1");
    const first = await upload(agent, "resume-v1.pdf", "application/pdf", pdfBytes);
    expect((await content(agent, first.id, first.currentVersionId).expect(200)).body).toEqual(pdfBytes);
    // "View PDF" (?view=1) must be served inline so the browser can display it; plain download stays an attachment.
    const viewed = await agent.get(`/api/resumes/${first.id}/versions/${first.currentVersionId}/content?view=1`).buffer(true).parse(readBytes).expect(200);
    expect(viewed.headers["content-type"]).toMatch(/^application\/pdf/);
    expect(viewed.headers["content-disposition"]).toMatch(/^inline/);
    const downloaded = await content(agent, first.id, first.currentVersionId).expect(200);
    expect(downloaded.headers["content-disposition"]).toMatch(/^attachment/);

    const docxBytes = Buffer.from("synthetic docx resume v2");
    const replaced = (await agent.post(`/api/resumes/${first.id}/versions`)
      .attach("resume", docxBytes, { filename: "resume-v2.docx", contentType: DOCX }).expect(200)).body as Resume;
    expect(replaced.id).toBe(first.id);
    expect(replaced.currentVersionId).not.toBe(first.currentVersionId);

    const afterRestart = await login(restart(), "resume.a@example.com");
    const list = (await afterRestart.get("/api/resumes").expect(200)).body as Resume[];
    expect(list.map(r => [r.id, r.currentVersionId])).toEqual([[first.id, replaced.currentVersionId]]);
    expect((await content(afterRestart, first.id, replaced.currentVersionId).expect(200)).body).toEqual(docxBytes);

    await afterRestart.delete(`/api/resumes/${first.id}`).expect(204);
    expect((await afterRestart.get("/api/resumes").expect(200)).body).toEqual([]);
    await afterRestart.get(`/api/resumes/${first.id}/versions/${replaced.currentVersionId}/content`).expect(404);
  });
});

describe("AT-US04-2 (#53): reject unsafe, oversize and cross-account resume operations", () => {
  it("rejects bad uploads, keeps the previous file after a failed replacement, and blocks account B", async () => {
    const { agent: a } = await register(app, "owner.a@example.com");
    const original = Buffer.from("%PDF-1.4 owner A resume");
    const resume = await upload(a, "a.pdf", "application/pdf", original);
    await a.post("/api/resumes").attach("resume", Buffer.from("text"), { filename: "notes.txt", contentType: "text/plain" }).expect(400);
    await a.post("/api/resumes").attach("resume", Buffer.alloc(5 * 1024 * 1024 + 1), { filename: "big.pdf", contentType: "application/pdf" }).expect(413);
    await a.post(`/api/resumes/${resume.id}/versions`).attach("resume", Buffer.from("text"), { filename: "bad.txt", contentType: "text/plain" }).expect(400);
    expect(((await a.get("/api/resumes").expect(200)).body as Resume[])[0].currentVersionId).toBe(resume.currentVersionId);
    expect((await content(a, resume.id, resume.currentVersionId).expect(200)).body).toEqual(original);

    const { agent: b } = await register(app, "other.b@example.com", "Candidate B");
    await b.get(`/api/resumes/${resume.id}/versions/${resume.currentVersionId}/content`).expect(404);
    await b.post(`/api/resumes/${resume.id}/versions`).attach("resume", Buffer.from("%PDF-1.4 B"), { filename: "b.pdf", contentType: "application/pdf" }).expect(404);
    await b.delete(`/api/resumes/${resume.id}`).expect(404);
    expect((await content(a, resume.id, resume.currentVersionId).expect(200)).body).toEqual(original);
  });
});

describe("AT-US05-1 (#54): recruiter manages an owned posting", () => {
  it("creates, edits and closes a posting that then leaves search and rejects applications", async () => {
    const recruiter = await registerRecruiter(app, "recruiter.r@example.com", "Synthetic Labs");
    const job = await createJob(recruiter);
    await recruiter.patch(`/api/recruiter/jobs/${job.id}`).send({ title: "Senior QA Engineer" }).expect(200);
    const restarted = restart();
    expect((await request(restarted).get(`/api/jobs/${job.id}`).expect(200)).body.title).toBe("Senior QA Engineer");

    await recruiter.patch(`/api/recruiter/jobs/${job.id}`).send({ status: "closed" }).expect(200);
    await request(app).get(`/api/jobs/${job.id}`).expect(404);
    const listed = (await request(app).get("/api/jobs").expect(200)).body.jobs as Array<{ id: string }>;
    expect(listed.map(j => j.id)).not.toContain(job.id);

    const { agent: candidate } = await register(app, "applicant@example.com");
    const resume = await upload(candidate, "cv.pdf");
    await apply(candidate, job.id, resume).expect(404);
  });
});

describe("AT-US05-2 (#55): reject unauthorized posting management", () => {
  it("blocks other recruiters and candidates and rejects invalid postings", async () => {
    const r = await registerRecruiter(app, "owner.r@example.com", "Synthetic Labs");
    const s = await registerRecruiter(app, "other.s@example.com", "Other Co");
    const { agent: c } = await register(app, "cand.c@example.com");
    const job = await createJob(r);
    await s.patch(`/api/recruiter/jobs/${job.id}`).send({ title: "Hijacked" }).expect(404);
    await s.delete(`/api/recruiter/jobs/${job.id}`).expect(404);
    await c.patch(`/api/recruiter/jobs/${job.id}`).send({ title: "Hijacked" }).expect(403);
    await r.post("/api/recruiter/jobs").send({ ...posting, title: "x" }).expect(400);
    const own = (await r.get("/api/recruiter/jobs").expect(200)).body as Array<{ title: string }>;
    expect(own.map(j => j.title)).toEqual([posting.title]);
  });
});

describe("AT-US06-1 (#56): find jobs with combined filters and open details", () => {
  it("returns only matching active jobs and full details", async () => {
    const r = await registerRecruiter(app, "search.r@example.com", "Synthetic Labs");
    const match = await createJob(r, { title: "QA Engineer", location: "Montreal, QC", category: "Engineering" });
    await createJob(r, { title: "QA Analyst", location: "Toronto, ON", category: "Engineering" });
    await createJob(r, { title: "Product Designer", location: "Montreal, QC", category: "Design" });
    const closed = await createJob(r, { title: "QA Engineer (closed)", location: "Montreal, QC", category: "Engineering" });
    await r.patch(`/api/recruiter/jobs/${closed.id}`).send({ status: "closed" }).expect(200);

    const filtered = (await request(app).get("/api/jobs").query({ keyword: "QA", location: "Montreal", category: "Engineering" }).expect(200)).body;
    expect(filtered.jobs.map((j: { id: string }) => j.id)).toEqual([match.id]);
    const detail = (await request(app).get(`/api/jobs/${match.id}`).expect(200)).body;
    expect(detail).toMatchObject({ title: "QA Engineer", companyName: "Synthetic Labs", location: "Montreal, QC", category: "Engineering", description: posting.description });

    const all = (await request(app).get("/api/jobs").expect(200)).body;
    expect(all.pagination.total).toBe(3);
    expect(all.jobs.map((j: { id: string }) => j.id)).not.toContain(closed.id);
  });
});

describe("AT-US06-2 (#57): handle empty results and unavailable job data (API part)", () => {
  it("returns an empty result, 404 for missing/closed jobs and 400 for invalid queries", async () => {
    const r = await registerRecruiter(app, "empty.r@example.com", "Synthetic Labs");
    const closed = await createJob(r);
    await r.patch(`/api/recruiter/jobs/${closed.id}`).send({ status: "closed" }).expect(200);
    const empty = (await request(app).get("/api/jobs").query({ keyword: "no-such-keyword-xyz" }).expect(200)).body;
    expect(empty.jobs).toEqual([]);
    expect(empty.pagination.total).toBe(0);
    await request(app).get("/api/jobs/00000000-0000-4000-8000-000000000000").expect(404);
    await request(app).get("/api/jobs/not-a-uuid").expect(404);
    await request(app).get(`/api/jobs/${closed.id}`).expect(404);
    await request(app).get("/api/jobs").query({ limit: 0 }).expect(400);
  });
});

/** Shared fixture for the application, status and recruiter-view specifications. */
const applicationFixture = async () => {
  const r = await registerRecruiter(app, "hiring.r@example.com", "Synthetic Labs");
  const job = await createJob(r);
  const { agent: a, user } = await register(app, "applicant.a@example.com", "Applicant A");
  const resume = await upload(a, "applicant-a.pdf", "application/pdf", Buffer.from("%PDF-1.4 applicant A submitted"));
  const submitted = await apply(a, job.id, resume).expect(201);
  return { r, job, a, candidateId: user.id, resume, applicationId: submitted.body.id as string, submitted: submitted.body };
};

describe("AT-US08-1 (#60): submit an application with confirmation", () => {
  it("persists exactly one Applied application with the submitted resume version", async () => {
    const { a, resume, applicationId, submitted } = await applicationFixture();
    expect(submitted.status).toBe("Applied");
    expect(submitted.confirmation).toContain(applicationId);
    await a.post(`/api/resumes/${resume.id}/versions`)
      .attach("resume", Buffer.from("%PDF-1.4 newer"), { filename: "newer.pdf", contentType: "application/pdf" }).expect(200);

    const again = await login(restart(), "applicant.a@example.com");
    const list = (await again.get("/api/applications").expect(200)).body as Array<{ id: string; status: string; resume: { versionId: string } }>;
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ id: applicationId, status: "Applied" });
    expect(list[0].resume.versionId).toBe(resume.currentVersionId);
  });
});

describe("AT-US08-2 (#61): reject duplicate, closed-job and foreign-resume applications", () => {
  it("rejects every invalid submission and persists nothing extra", async () => {
    const { r, job, a, resume } = await applicationFixture();
    await apply(a, job.id, resume).expect(409);
    await a.post(`/api/jobs/${job.id}/applications`).send({}).expect(400);
    const { agent: b } = await register(app, "applicant.b@example.com", "Applicant B");
    const bResume = await upload(b, "b.pdf");
    const other = await createJob(r, { title: "Second Role" });
    await apply(a, other.id, bResume).expect(404);
    const closed = await createJob(r, { title: "Closed Role" });
    await r.patch(`/api/recruiter/jobs/${closed.id}`).send({ status: "closed" }).expect(200);
    await apply(a, closed.id, resume).expect(404);
    await apply(a, "00000000-0000-4000-8000-000000000000", resume).expect(404);
    expect(await count(`SELECT COUNT(*) AS n FROM "Application"`, [])).toBe(1);
  });
});

describe("AT-US09-1 (#62): display all five statuses and history", () => {
  it("records every recruiter status change in order and keeps it after restart", async () => {
    const { r, a, applicationId } = await applicationFixture();
    for (const status of ["Under Review", "Interview", "Offered", "Rejected"]) {
      await r.patch(`/api/applications/${applicationId}/status`).send({ status }).expect(200);
    }
    const expected = ["Applied", "Under Review", "Interview", "Offered", "Rejected"];
    const detail = (await a.get(`/api/applications/${applicationId}`).expect(200)).body;
    expect(detail.status).toBe("Rejected");
    expect(detail.history.map((e: { status: string }) => e.status)).toEqual(expected);

    const again = await login(restart(), "applicant.a@example.com");
    const afterRestart = (await again.get(`/api/applications/${applicationId}`).expect(200)).body;
    expect(afterRestart.history.map((e: { status: string }) => e.status)).toEqual(expected);
  });
});

describe("AT-US09-2 (#63): protect application and status changes", () => {
  it("rejects reads and changes by anyone but the owning candidate/recruiter, and unknown statuses", async () => {
    const { a, r, applicationId } = await applicationFixture();
    const { agent: b } = await register(app, "applicant.b@example.com", "Applicant B");
    const s = await registerRecruiter(app, "other.s@example.com", "Other Co");
    await b.get(`/api/applications/${applicationId}`).expect(404);
    await a.patch(`/api/applications/${applicationId}/status`).send({ status: "Offered" }).expect(403);
    await s.patch(`/api/applications/${applicationId}/status`).send({ status: "Offered" }).expect(404);
    await r.patch(`/api/applications/${applicationId}/status`).send({ status: "Hired" }).expect(400);
    const detail = (await a.get(`/api/applications/${applicationId}`).expect(200)).body;
    expect(detail.status).toBe("Applied");
    expect(detail.history.map((e: { status: string }) => e.status)).toEqual(["Applied"]);
  });
});

describe("AT-US12-1 (#68): recruiter views applicants for own posting", () => {
  it("lists the applicant with the submitted resume version and serves that version", async () => {
    const { r, job, resume } = await applicationFixture();
    const applicants = (await r.get(`/api/recruiter/jobs/${job.id}/applications`).expect(200)).body;
    expect(applicants).toHaveLength(1);
    // The recruiter view nests the candidate summary (candidate.fullName), unlike the candidate's own view (candidateName).
    expect(applicants[0]).toMatchObject({ candidate: { fullName: "Applicant A" }, status: "Applied" });
    expect(applicants[0].resume.versionId).toBe(resume.currentVersionId);
    const bytes = await content(r, resume.id, resume.currentVersionId).expect(200);
    expect(bytes.body).toEqual(Buffer.from("%PDF-1.4 applicant A submitted"));
  });
});

describe("AT-US12-2 (#69): prevent cross-recruiter applicant access", () => {
  it("returns no applicant data or resume bytes to another recruiter or the candidate", async () => {
    const { a, job, resume } = await applicationFixture();
    const s = await registerRecruiter(app, "other.s@example.com", "Other Co");
    await s.get(`/api/recruiter/jobs/${job.id}/applications`).expect(404);
    await s.get(`/api/resumes/${resume.id}/versions/${resume.currentVersionId}/content`).expect(404);
    await a.get(`/api/recruiter/jobs/${job.id}/applications`).expect(403);
  });
});
