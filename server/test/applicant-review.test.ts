import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";
import { localDate } from "../src/repositories/jobs.js";

// Sprint 3 #94: recruiter dashboard counts, applicant filters and status review. Synthetic fixtures only.
const PASSWORD = "Demo-password-123";
const deadline = localDate(new Date(Date.now() + 30 * 86_400_000));
type App = ReturnType<typeof createApp>;
type Agent = ReturnType<typeof request.agent>;

let dataDirectory: string;
let app: App;
let owner: Agent;
let other: Agent;

const register = async (email: string, fullName = "Synthetic User") => {
  const agent = request.agent(app);
  const { id } = (await agent.post("/api/auth/register").send({ fullName, email, password: PASSWORD }).expect(201)).body as { id: string };
  return { agent, id };
};
const recruiter = async (email: string, company: string) => {
  const account = await register(email);
  await database().query(`UPDATE "User" SET role = 'recruiter', "companyName" = $2 WHERE id = $1`, [account.id, company]);
  return account.agent;
};
const createPosting = async (agent: Agent, title: string) =>
  (await agent.post("/api/recruiter/jobs").send({
    title, description: "A synthetic posting for applicant review tests.", location: "Montreal, QC",
    category: "Engineering", workplaceType: "Hybrid", deadline
  }).expect(201)).body.id as string;
const applicant = async (email: string, fullName: string, jobId: string, coverLetter?: string) => {
  const { agent } = await register(email, fullName);
  const resume = (await agent.post("/api/resumes")
    .attach("resume", Buffer.from(`%PDF-1.4 ${fullName}`), { filename: `${fullName}.pdf`, contentType: "application/pdf" })
    .expect(201)).body as { id: string; currentVersionId: string };
  const application = (await agent.post(`/api/jobs/${jobId}/applications`)
    .send({ resumeId: resume.id, resumeVersionId: resume.currentVersionId, ...(coverLetter ? { coverLetter } : {}) })
    .expect(201)).body as { id: string };
  return { agent, resume, applicationId: application.id };
};
const setStatus = (agent: Agent, applicationId: string, status: string) =>
  agent.patch(`/api/applications/${applicationId}/status`).send({ status });
const submittedAt = (applicationId: string, utc: string) =>
  database().query(`UPDATE "Application" SET "submittedAt" = $2 WHERE id = $1`, [applicationId, utc]);

beforeEach(async () => {
  dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-review-"));
  app = createApp({ dataDirectory });
  owner = await recruiter("owner@example.com", "Example Labs");
  other = await recruiter("other@example.com", "Other Co");
});
afterEach(() => rmSync(dataDirectory, { recursive: true, force: true }));

it("shows only the recruiter's postings with accurate per-status counts", async () => {
  const backend = await createPosting(owner, "Backend Developer");
  const empty = await createPosting(owner, "Empty Role");
  const foreign = await createPosting(other, "Other Company Role");
  const a = await applicant("a@example.com", "Ada", backend);
  const b = await applicant("b@example.com", "Ben", backend);
  await applicant("c@example.com", "Cy", backend);
  await applicant("d@example.com", "Di", foreign);
  await setStatus(owner, a.applicationId, "Interview").expect(200);
  await setStatus(owner, b.applicationId, "Rejected").expect(200);

  const postings = (await owner.get("/api/recruiter/jobs").expect(200)).body as Array<{ id: string; applicantCount: number; statusCounts: Record<string, number> }>;
  expect(postings.map(posting => posting.id).sort()).toEqual([backend, empty].sort());
  expect(postings.find(posting => posting.id === backend)).toMatchObject({
    applicantCount: 3,
    statusCounts: { Applied: 1, "Under Review": 0, Interview: 1, Offered: 0, Rejected: 1 }
  });
  expect(postings.find(posting => posting.id === empty)).toMatchObject({
    applicantCount: 0,
    statusCounts: { Applied: 0, "Under Review": 0, Interview: 0, Offered: 0, Rejected: 0 }
  });
});

it("filters applicants by status and Montreal submission dates, together", async () => {
  const jobId = await createPosting(owner, "Backend Developer");
  const early = await applicant("early@example.com", "Early", jobId);
  const boundary = await applicant("boundary@example.com", "Boundary", jobId);
  const late = await applicant("late@example.com", "Late", jobId);
  await submittedAt(early.applicationId, "2026-11-02T15:00:00Z");
  await submittedAt(boundary.applicationId, "2026-11-10T04:30:00Z"); // 23:30 on Nov 9 in Montreal
  await submittedAt(late.applicationId, "2026-11-12T15:00:00Z");
  await setStatus(owner, boundary.applicationId, "Under Review").expect(200);
  await setStatus(owner, late.applicationId, "Under Review").expect(200);

  const names = async (query: Record<string, string>) =>
    ((await owner.get(`/api/recruiter/jobs/${jobId}/applications`).query(query).expect(200)).body as Array<{ candidate: { fullName: string } }>)
      .map(item => item.candidate.fullName);

  expect(await names({})).toEqual(["Late", "Boundary", "Early"]);
  expect(await names({ status: "Under Review" })).toEqual(["Late", "Boundary"]);
  expect(await names({ from: "2026-11-10" })).toEqual(["Late"]);
  expect(await names({ to: "2026-11-09" })).toEqual(["Boundary", "Early"]);
  expect(await names({ status: "Under Review", from: "2026-11-09", to: "2026-11-11" })).toEqual(["Boundary"]);
  expect(await names({ status: "Offered" })).toEqual([]);

  for (const query of [{ status: "Hired" }, { from: "2026-13-01" }, { from: "2026-11-12", to: "2026-11-01" }, { sort: "name" }]) {
    await owner.get(`/api/recruiter/jobs/${jobId}/applications`).query(query).expect(400);
  }
});

it("shows submitted details: cover letter and the exact resume version", async () => {
  const jobId = await createPosting(owner, "Backend Developer");
  const withLetter = await applicant("letter@example.com", "Letter", jobId, "I enjoy building reliable APIs.");
  await applicant("plain@example.com", "Plain", jobId);
  await withLetter.agent.post(`/api/resumes/${withLetter.resume.id}/versions`)
    .attach("resume", Buffer.from("%PDF-1.4 replacement"), { filename: "new.pdf", contentType: "application/pdf" }).expect(200);

  const list = (await owner.get(`/api/recruiter/jobs/${jobId}/applications`).expect(200)).body as Array<{ candidate: { fullName: string }; coverLetter?: string; resume: { id: string; versionId: string } }>;
  const letter = list.find(item => item.candidate.fullName === "Letter")!;
  expect(letter.coverLetter).toBe("I enjoy building reliable APIs.");
  expect(letter.resume.versionId).toBe(withLetter.resume.currentVersionId);
  expect(list.find(item => item.candidate.fullName === "Plain")).not.toHaveProperty("coverLetter");
  const content = await owner.get(`/api/resumes/${letter.resume.id}/versions/${letter.resume.versionId}/content`).expect(200);
  expect(content.body).toEqual(Buffer.from("%PDF-1.4 Letter"));
});

it("allows exactly the five statuses, appends history in order and never overwrites it", async () => {
  const jobId = await createPosting(owner, "Backend Developer");
  const { agent: candidate, applicationId } = await applicant("cand@example.com", "Cand", jobId);

  for (const status of ["Hired", "applied", "", "Withdrawn"]) await setStatus(owner, applicationId, status).expect(400);
  for (const status of ["Under Review", "Interview", "Offered", "Rejected", "Applied"]) await setStatus(owner, applicationId, status).expect(200);
  await setStatus(owner, applicationId, "Applied").expect(409);

  const [entry] = (await owner.get(`/api/recruiter/jobs/${jobId}/applications`).expect(200)).body;
  expect(entry.history.map((item: { status: string }) => item.status)).toEqual(["Applied", "Under Review", "Interview", "Offered", "Rejected", "Applied"]);
  const times = entry.history.map((item: { changedAt: string }) => Date.parse(item.changedAt));
  expect([...times].sort((x, y) => x - y)).toEqual(times);

  // Refresh (new app instance) keeps the same status and full history.
  const refreshed = request.agent(createApp({ dataDirectory }));
  await refreshed.post("/api/auth/login").send({ email: "owner@example.com", password: PASSWORD }).expect(200);
  const [again] = (await refreshed.get(`/api/recruiter/jobs/${jobId}/applications`).expect(200)).body;
  expect(again).toMatchObject({ status: "Applied", history: entry.history });
  expect((await candidate.get(`/api/applications/${applicationId}`).expect(200)).body.status).toBe("Applied");
});

it("keeps applicant details and resumes away from candidates and unrelated recruiters", async () => {
  const jobId = await createPosting(owner, "Backend Developer");
  const { agent: candidate, resume, applicationId } = await applicant("cand@example.com", "Cand", jobId);
  const { agent: stranger } = await register("stranger@example.com");
  const resumeUrl = `/api/resumes/${resume.id}/versions/${resume.currentVersionId}/content`;

  await setStatus(candidate, applicationId, "Offered").expect(403);
  await setStatus(other, applicationId, "Offered").expect(404);
  await setStatus(stranger, applicationId, "Offered").expect(404);
  await other.get(`/api/recruiter/jobs/${jobId}/applications`).expect(404);
  await candidate.get(`/api/recruiter/jobs/${jobId}/applications`).expect(403);
  await other.get(`/api/applications/${applicationId}`).expect(404);
  await stranger.get(`/api/applications/${applicationId}`).expect(404);
  await other.get(resumeUrl).expect(404);
  await stranger.get(resumeUrl).expect(404);
  expect((await owner.get(`/api/applications/${applicationId}`).expect(200)).body.status).toBe("Applied");
});

it("returns submission and history times in UTC regardless of the server time zone", async () => {
  const jobId = await createPosting(owner, "Backend Developer");
  const { applicationId } = await applicant("tz@example.com", "Tz", jobId);
  await submittedAt(applicationId, "2026-11-10T04:30:00Z");
  await database().query(`UPDATE "ApplicationStatusEvent" SET "changedAt" = '2026-11-10T04:30:00Z' WHERE "applicationId" = $1`, [applicationId]);
  const previous = process.env.TZ;
  process.env.TZ = "America/Toronto";
  try {
    const [entry] = (await owner.get(`/api/recruiter/jobs/${jobId}/applications`).expect(200)).body;
    expect(entry.submittedAt).toBe("2026-11-10T04:30:00.000Z");
    expect(entry.history[0].changedAt).toBe("2026-11-10T04:30:00.000Z");
    expect((await owner.get(`/api/applications/${applicationId}`).expect(200)).body.submittedAt).toBe("2026-11-10T04:30:00.000Z");
  } finally {
    if (previous === undefined) delete process.env.TZ; else process.env.TZ = previous;
  }
});
