import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";

/**
 * Sprint 3 integrated acceptance regression (#95). Each describe block names the story/acceptance
 * issue it executes, so docs/sprint-3/ACCEPTANCE_MATRIX.md can link a case to a PASS at a commit.
 * Cross-feature flows go through the public API exactly as the browser does. Synthetic data only.
 * #92 (AI matching, mocked provider) and #96 (analytics) have their own suites in their PRs.
 */
const PASSWORD = "Demo-password-123";
type Agent = ReturnType<typeof request.agent>;

let dataDirectory: string;
let clock: Date;
let app: ReturnType<typeof createApp>;

const register = async (email: string, fullName: string) => {
  const agent = request.agent(app);
  const { id } = (await agent.post("/api/auth/register").send({ fullName, email, password: PASSWORD }).expect(201)).body as { id: string };
  return { agent, id };
};
const recruiter = async (email: string) => {
  const account = await register(email, "Rita Recruiter");
  await database().query(`UPDATE "User" SET role = 'recruiter', "companyName" = 'Example Labs' WHERE id = $1`, [account.id]);
  return account.agent;
};
const seeker = async (email: string, fullName: string) => {
  const { agent } = await register(email, fullName);
  const resume = (await agent.post("/api/resumes")
    .attach("resume", Buffer.from(`%PDF-1.4 ${fullName}`), { filename: "resume.pdf", contentType: "application/pdf" })
    .expect(201)).body as { id: string; currentVersionId: string };
  return { agent, apply: (jobId: string) => agent.post(`/api/jobs/${jobId}/applications`).send({ resumeId: resume.id, resumeVersionId: resume.currentVersionId, coverLetter: `Hello from ${fullName}.` }) };
};
const createPosting = async (agent: Agent, deadline: string) =>
  (await agent.post("/api/recruiter/jobs").send({
    title: "QA Engineer", description: "Synthetic posting used by the Sprint 3 acceptance tests.",
    location: "Montreal, QC", category: "Engineering", workplaceType: "Hybrid", deadline
  }).expect(201)).body.id as string;
const types = async (agent: Agent) =>
  ((await agent.get("/api/notifications").expect(200)).body.notifications as Array<{ type: string }>).map(item => item.type);

beforeEach(() => {
  dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-acceptance-s3-"));
  clock = new Date("2026-11-13T15:00:00Z");
  app = createApp({ dataDirectory, now: () => clock });
});
afterEach(() => rmSync(dataDirectory, { recursive: true, force: true }));

describe("AT-S3-91 (#91): recruiter posting lifecycle end to end", () => {
  it("creates with a deadline, accepts an application, closes, rejects new applications, reopens and stops at the deadline", async () => {
    const owner = await recruiter("owner@example.com");
    const jobId = await createPosting(owner, "2026-11-20");
    const first = await seeker("first@example.com", "First Seeker");
    const second = await seeker("second@example.com", "Second Seeker");
    const third = await seeker("third@example.com", "Third Seeker");

    await first.apply(jobId).expect(201);
    await owner.patch(`/api/recruiter/jobs/${jobId}`).send({ status: "closed" }).expect(200);
    await second.apply(jobId).expect(404);
    await owner.delete(`/api/recruiter/jobs/${jobId}`).expect(409);
    await owner.patch(`/api/recruiter/jobs/${jobId}`).send({ status: "active" }).expect(200);
    await third.apply(jobId).expect(201); // reopened postings accept applications again
    clock = new Date("2026-11-21T05:30:00Z"); // after Nov 20 ends in Montreal
    await second.apply(jobId).expect(404);
    expect((await owner.get("/api/recruiter/jobs").expect(200)).body[0]).toMatchObject({ acceptingApplications: false, applicantCount: 2 });
  });
});

describe("AT-S3-94 (#94): recruiter reviews, filters and updates applicants", () => {
  it("filters by status and date, updates status with history, and the candidate sees the result", async () => {
    const owner = await recruiter("owner@example.com");
    const jobId = await createPosting(owner, "2026-11-30");
    const ada = await seeker("ada@example.com", "Ada Seeker");
    const ben = await seeker("ben@example.com", "Ben Seeker");
    const adaApplication = (await ada.apply(jobId).expect(201)).body.id as string;
    await ben.apply(jobId).expect(201);

    await owner.patch(`/api/applications/${adaApplication}/status`).send({ status: "Interview" }).expect(200);
    const interviewing = (await owner.get(`/api/recruiter/jobs/${jobId}/applications`).query({ status: "Interview" }).expect(200)).body;
    expect(interviewing).toEqual([expect.objectContaining({ id: adaApplication, coverLetter: "Hello from Ada Seeker." })]);
    expect(interviewing[0].history.map((entry: { status: string }) => entry.status)).toEqual(["Applied", "Interview"]);
    expect((await owner.get("/api/recruiter/jobs").expect(200)).body[0].statusCounts).toMatchObject({ Applied: 1, Interview: 1 });
    expect((await ada.agent.get(`/api/applications/${adaApplication}`).expect(200)).body.status).toBe("Interview");
    await ben.agent.patch(`/api/applications/${adaApplication}/status`).send({ status: "Offered" }).expect(404);
  });
});

describe("AT-S3-93 (#93): notifications follow the hiring flow", () => {
  it("recruiter is told about the application and the candidate about each status change, once each", async () => {
    const owner = await recruiter("owner@example.com");
    const jobId = await createPosting(owner, "2026-11-30");
    const ada = await seeker("ada@example.com", "Ada Seeker");
    const applicationId = (await ada.apply(jobId).expect(201)).body.id as string;
    await owner.patch(`/api/applications/${applicationId}/status`).send({ status: "Under Review" }).expect(200);
    await owner.patch(`/api/applications/${applicationId}/status`).send({ status: "Interview" }).expect(200);
    await owner.patch(`/api/applications/${applicationId}/status`).send({ status: "Interview" }).expect(409);

    expect(await types(owner)).toEqual(["application_received"]);
    expect(await types(ada.agent)).toEqual(["interview_invited", "status_changed"]);
  });
});

describe("AT-US11-1 (#66): create one eligible reminder", () => {
  it("evaluating twice for the same approaching deadline shows exactly one reminder with the right job", async () => {
    const owner = await recruiter("owner@example.com");
    const jobId = await createPosting(owner, "2026-11-20");
    const ada = await seeker("ada@example.com", "Ada Seeker");
    await ada.agent.put(`/api/jobs/${jobId}/reminder`).expect(200);
    clock = new Date("2026-11-19T15:00:00Z");
    await ada.agent.get("/api/notifications").expect(200);
    const { body } = await ada.agent.get("/api/notifications").expect(200);
    expect(body.notifications).toEqual([expect.objectContaining({ type: "deadline_reminder", jobId })]);
    expect(body.notifications[0].body).toContain("November 20, 2026");
  });
});

describe("AT-US11-2 (#67): respect disabled and dismissed reminders", () => {
  it("disabled, dismissed and expired cases do not generate reminders again", async () => {
    const owner = await recruiter("owner@example.com");
    const jobId = await createPosting(owner, "2026-11-20");
    const disabled = await seeker("disabled@example.com", "Disabled Seeker");
    const dismissed = await seeker("dismissed@example.com", "Dismissed Seeker");
    const expiring = await seeker("expiring@example.com", "Expiring Seeker");
    for (const person of [disabled, dismissed, expiring]) await person.agent.put(`/api/jobs/${jobId}/reminder`).expect(200);
    await disabled.agent.put("/api/notifications/preferences").send({ deadlineReminders: false }).expect(200);

    clock = new Date("2026-11-19T15:00:00Z");
    expect(await types(disabled.agent)).toEqual([]);
    const [reminder] = (await dismissed.agent.get("/api/notifications").expect(200)).body.notifications;
    await dismissed.agent.delete(`/api/notifications/${reminder.id}`).expect(204);
    expect(await types(dismissed.agent)).toEqual([]);

    // A reminder that was shown before the deadline must disappear once the deadline day ends.
    expect(await types(expiring.agent)).toEqual(["deadline_reminder"]);
    clock = new Date("2026-11-21T06:00:00Z"); // expired
    expect(await types(expiring.agent)).toEqual([]);
    await disabled.agent.put("/api/notifications/preferences").send({ deadlineReminders: true }).expect(200);
    expect(await types(disabled.agent)).toEqual([]);
    expect(await types(dismissed.agent)).toEqual([]);
  });
});
