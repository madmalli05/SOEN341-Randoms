import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";
import { notifyApplicationReceived, notifyStatusChanged } from "../src/repositories/notifications.js";

// Sprint 3 #93: in-app notifications and deadline reminders. Synthetic fixtures only.
const PASSWORD = "Demo-password-123";
type App = ReturnType<typeof createApp>;
type Agent = ReturnType<typeof request.agent>;
type Notice = { id: string; type: string; title: string; body: string; applicationId?: string; jobId?: string; createdAt: string; read: boolean };

let dataDirectory: string;
let clock: Date;
let app: App;
let recruiter: Agent;
let jobId: string;

const register = async (email: string, fullName: string) => {
  const agent = request.agent(app);
  const { id } = (await agent.post("/api/auth/register").send({ fullName, email, password: PASSWORD }).expect(201)).body as { id: string };
  return { agent, id };
};
const seeker = async (email: string, fullName: string) => {
  const { agent } = await register(email, fullName);
  const resume = (await agent.post("/api/resumes")
    .attach("resume", Buffer.from("%PDF-1.4 synthetic"), { filename: "resume.pdf", contentType: "application/pdf" })
    .expect(201)).body as { id: string; currentVersionId: string };
  return {
    agent,
    apply: async (job = jobId) => (await agent.post(`/api/jobs/${job}/applications`)
      .send({ resumeId: resume.id, resumeVersionId: resume.currentVersionId }).expect(201)).body.id as string
  };
};
const notices = async (agent: Agent, filter = "all") =>
  (await agent.get("/api/notifications").query({ filter }).expect(200)).body as { notifications: Notice[]; unreadCount: number };
const post = async (agent: Agent, title: string, deadline: string) =>
  (await agent.post("/api/recruiter/jobs").send({
    title, description: "A synthetic posting for notification tests.", location: "Montreal, QC",
    category: "Engineering", workplaceType: "Remote", deadline
  }).expect(201)).body.id as string;

beforeEach(async () => {
  dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-notifications-"));
  clock = new Date("2026-11-13T15:00:00Z");
  app = createApp({ dataDirectory, now: () => clock });
  const account = await register("recruiter@example.com", "Rita Recruiter");
  await database().query(`UPDATE "User" SET role = 'recruiter', "companyName" = 'Example Labs' WHERE id = $1`, [account.id]);
  recruiter = account.agent;
  jobId = await post(recruiter, "Backend Developer", "2026-11-20");
});
afterEach(() => rmSync(dataDirectory, { recursive: true, force: true }));

describe("event notifications", () => {
  it("notifies only the posting's recruiter of a new application", async () => {
    const other = await register("other@example.com", "Other Recruiter");
    await database().query(`UPDATE "User" SET role = 'recruiter', "companyName" = 'Other Co' WHERE id = $1`, [other.id]);
    const ada = await seeker("ada@example.com", "Ada Applicant");
    const applicationId = await ada.apply();

    const inbox = await notices(recruiter);
    expect(inbox.unreadCount).toBe(1);
    expect(inbox.notifications).toEqual([expect.objectContaining({
      type: "application_received", title: "New application", body: "Ada Applicant applied to Backend Developer.", applicationId, jobId, read: false
    })]);
    expect((await notices(other.agent)).notifications).toEqual([]);
    expect((await notices(ada.agent)).notifications).toEqual([]);
  });

  it("notifies the candidate of each status change and turns Interview into an invitation", async () => {
    const ada = await seeker("ada@example.com", "Ada Applicant");
    const applicationId = await ada.apply();
    await recruiter.patch(`/api/applications/${applicationId}/status`).send({ status: "Under Review" }).expect(200);
    await recruiter.patch(`/api/applications/${applicationId}/status`).send({ status: "Interview" }).expect(200);
    await recruiter.patch(`/api/applications/${applicationId}/status`).send({ status: "Interview" }).expect(409);

    const inbox = await notices(ada.agent);
    expect(inbox.notifications.map(item => item.type)).toEqual(["interview_invited", "status_changed"]);
    expect(inbox.notifications[0]).toMatchObject({ title: "Interview invitation", applicationId, jobId });
    expect(inbox.notifications[0].body).toContain("Example Labs would like to interview you for Backend Developer");
    expect(inbox.notifications[1].body).toBe("Your application for Backend Developer at Example Labs is now Under Review.");
    // The recruiter made the change, so they only have the original new-application notice.
    expect((await notices(recruiter)).notifications.map(item => item.type)).toEqual(["application_received"]);
  });

  it("never duplicates a notification when the same event is delivered again", async () => {
    const ada = await seeker("ada@example.com", "Ada Applicant");
    const applicationId = await ada.apply();
    await recruiter.patch(`/api/applications/${applicationId}/status`).send({ status: "Offered" }).expect(200);
    const { rows: [event] } = await database().query<{ id: string }>(
      `SELECT id FROM "ApplicationStatusEvent" WHERE "applicationId" = $1 AND status = 'Offered'`, [applicationId]
    );
    await notifyStatusChanged(database(), event.id);
    await notifyStatusChanged(database(), event.id);
    await notifyApplicationReceived(database(), applicationId);
    expect((await notices(ada.agent)).notifications).toHaveLength(1);
    expect((await notices(recruiter)).notifications).toHaveLength(1);
  });
});

describe("reading, dismissing and ownership", () => {
  it("supports unread/read state, mark all read and permanent dismissal for the recipient only", async () => {
    const ada = await seeker("ada@example.com", "Ada Applicant");
    const ben = await seeker("ben@example.com", "Ben Applicant");
    await ada.apply();
    await ben.apply();
    const [first, second] = (await notices(recruiter)).notifications;

    await ada.agent.patch(`/api/notifications/${first.id}`).send({ read: true }).expect(404);
    await ada.agent.delete(`/api/notifications/${first.id}`).expect(404);
    await recruiter.patch("/api/notifications/not-a-uuid").send({ read: true }).expect(404);
    await recruiter.patch(`/api/notifications/${first.id}`).send({ read: "yes" }).expect(400);

    await recruiter.patch(`/api/notifications/${first.id}`).send({ read: true }).expect(204);
    let inbox = await notices(recruiter);
    expect(inbox.unreadCount).toBe(1);
    expect((await notices(recruiter, "unread")).notifications.map(item => item.id)).toEqual([second.id]);
    await recruiter.patch(`/api/notifications/${first.id}`).send({ read: false }).expect(204);
    expect((await recruiter.get("/api/notifications/unread-count").expect(200)).body).toEqual({ unreadCount: 2 });

    await recruiter.post("/api/notifications/read-all").expect(204);
    expect((await notices(recruiter)).unreadCount).toBe(0);

    await recruiter.delete(`/api/notifications/${first.id}`).expect(204);
    await recruiter.delete(`/api/notifications/${first.id}`).expect(404);
    inbox = await notices(recruiter);
    expect(inbox.notifications.map(item => item.id)).toEqual([second.id]);
    await notifyApplicationReceived(database(), first.applicationId!);
    expect((await notices(recruiter)).notifications.map(item => item.id)).toEqual([second.id]);
  });

  it("leaves other accounts' notices unread when one account marks all read", async () => {
    const ada = await seeker("ada@example.com", "Ada Applicant");
    await ada.apply();

    await ada.agent.post("/api/notifications/read-all").expect(204);

    expect((await notices(recruiter)).unreadCount).toBe(1);
  });

  it("requires a session and keeps notifications after a server restart", async () => {
    await request(app).get("/api/notifications").expect(401);
    const ada = await seeker("ada@example.com", "Ada Applicant");
    await ada.apply();
    const [notice] = (await notices(recruiter)).notifications;
    await recruiter.patch(`/api/notifications/${notice.id}`).send({ read: true }).expect(204);

    const restarted = request.agent(createApp({ dataDirectory, now: () => clock }));
    await restarted.post("/api/auth/login").send({ email: "recruiter@example.com", password: PASSWORD }).expect(200);
    expect((await notices(restarted)).notifications).toEqual([expect.objectContaining({ id: notice.id, read: true })]);
  });
});

describe("deadline reminders", () => {
  it("creates one reminder from the day before the deadline (Montreal time) and expires it after the deadline", async () => {
    const ada = await seeker("ada@example.com", "Ada Applicant");
    await ada.agent.put(`/api/jobs/${jobId}/reminder`).expect(200, { enabled: true, deadline: "2026-11-20" });
    expect((await ada.agent.get(`/api/jobs/${jobId}/reminder`).expect(200)).body).toEqual({ enabled: true, deadline: "2026-11-20" });

    clock = new Date("2026-11-19T04:30:00Z"); // still Nov 18 in Montreal
    expect((await notices(ada.agent)).notifications).toEqual([]);

    clock = new Date("2026-11-19T05:30:00Z"); // Nov 19 in Montreal: the day before
    const due = (await notices(ada.agent)).notifications;
    expect(due).toEqual([expect.objectContaining({ type: "deadline_reminder", title: "Application deadline tomorrow", jobId, read: false })]);
    expect(due[0].body).toContain("until the end of November 20, 2026 (Montreal time)");

    clock = new Date("2026-11-20T15:00:00Z"); // deadline day: evaluating again must not add a second reminder
    const onDeadlineDay = (await notices(ada.agent)).notifications;
    expect(onDeadlineDay.map(item => item.id)).toEqual([due[0].id]);
    expect(onDeadlineDay[0].title).toBe("Applications close today");
    expect((await ada.agent.get("/api/notifications/unread-count").expect(200)).body.unreadCount).toBe(1);

    clock = new Date("2026-11-21T05:01:00Z"); // after the end of Nov 20 in Montreal
    expect((await notices(ada.agent)).notifications).toEqual([]);
  });

  it("uses 'closes today' when the first evaluation happens on the deadline day", async () => {
    const ada = await seeker("ada@example.com", "Ada Applicant");
    await ada.agent.put(`/api/jobs/${jobId}/reminder`).expect(200);
    clock = new Date("2026-11-20T23:00:00Z");
    expect((await notices(ada.agent)).notifications).toEqual([expect.objectContaining({ title: "Applications close today" })]);
  });

  it("respects the preference, dismissal, opting out, applying and closed postings", async () => {
    const ada = await seeker("ada@example.com", "Ada Applicant");
    await ada.agent.put(`/api/jobs/${jobId}/reminder`).expect(200);
    clock = new Date("2026-11-19T15:00:00Z");

    expect((await ada.agent.get("/api/notifications/preferences").expect(200)).body).toEqual({ deadlineReminders: true });
    await ada.agent.put("/api/notifications/preferences").send({ deadlineReminders: false }).expect(200, { deadlineReminders: false });
    expect((await notices(ada.agent)).notifications).toEqual([]);
    await ada.agent.put("/api/notifications/preferences").send({ deadlineReminders: "no" }).expect(400);

    await ada.agent.put("/api/notifications/preferences").send({ deadlineReminders: true }).expect(200);
    const [reminder] = (await notices(ada.agent)).notifications;
    expect(reminder.type).toBe("deadline_reminder");
    await ada.agent.delete(`/api/notifications/${reminder.id}`).expect(204);
    expect((await notices(ada.agent)).notifications).toEqual([]); // dismissed reminders do not come back

    const ben = await seeker("ben@example.com", "Ben Applicant");
    await ben.agent.put(`/api/jobs/${jobId}/reminder`).expect(200);
    expect((await notices(ben.agent)).notifications).toHaveLength(1);
    await ben.agent.delete(`/api/jobs/${jobId}/reminder`).expect(204);
    expect((await notices(ben.agent)).notifications).toEqual([]);

    const cy = await seeker("cy@example.com", "Cy Applicant");
    await cy.agent.put(`/api/jobs/${jobId}/reminder`).expect(200);
    expect((await notices(cy.agent)).notifications).toHaveLength(1);
    await cy.apply();
    expect((await notices(cy.agent)).notifications.filter(item => item.type === "deadline_reminder")).toEqual([]);

    const di = await seeker("di@example.com", "Di Applicant");
    await di.agent.put(`/api/jobs/${jobId}/reminder`).expect(200);
    await recruiter.patch(`/api/recruiter/jobs/${jobId}`).send({ status: "closed" }).expect(200);
    expect((await notices(di.agent)).notifications).toEqual([]);
  });

  it("limits reminder opt-ins to job seekers and open postings with a deadline", async () => {
    const ada = await seeker("ada@example.com", "Ada Applicant");
    await recruiter.put(`/api/jobs/${jobId}/reminder`).expect(403);
    await ada.agent.put("/api/jobs/not-a-uuid/reminder").expect(404);
    await ada.agent.put("/api/jobs/93000000-0000-4000-8000-000000000099/reminder").expect(404);
    const legacy = await post(recruiter, "Legacy Role", "2026-12-01");
    await database().query(`UPDATE "Job" SET deadline = NULL WHERE id = $1`, [legacy]);
    await ada.agent.put(`/api/jobs/${legacy}/reminder`).expect(409);
    expect((await ada.agent.get(`/api/jobs/${jobId}/reminder`).expect(200)).body).toEqual({ enabled: false, deadline: "2026-11-20" });
  });

  it("replaces a reminder when the recruiter changes the deadline", async () => {
    const ada = await seeker("ada@example.com", "Ada Applicant");
    await ada.agent.put(`/api/jobs/${jobId}/reminder`).expect(200);
    clock = new Date("2026-11-19T15:00:00Z");
    const [old] = (await notices(ada.agent)).notifications;
    expect(old.body).toContain("November 20, 2026");

    await recruiter.patch(`/api/recruiter/jobs/${jobId}`).send({ deadline: "2026-11-27" }).expect(200);
    expect((await notices(ada.agent)).notifications).toEqual([]); // old reminder no longer applies, new one not due yet
    clock = new Date("2026-11-26T15:00:00Z");
    const [fresh] = (await notices(ada.agent)).notifications;
    expect(fresh.id).not.toBe(old.id);
    expect(fresh.body).toContain("November 27, 2026");
  });
});

describe("timestamps", () => {
  it("returns UTC creation times regardless of the server time zone", async () => {
    const ada = await seeker("ada@example.com", "Ada Applicant");
    await ada.apply();
    const [notice] = (await notices(recruiter)).notifications;
    await database().query(`UPDATE "Notification" SET "createdAt" = '2026-11-13T02:55:00Z' WHERE id = $1`, [notice.id]);
    const previous = process.env.TZ;
    process.env.TZ = "America/Toronto";
    try {
      expect((await notices(recruiter)).notifications[0].createdAt).toBe("2026-11-13T02:55:00.000Z");
    } finally {
      if (previous === undefined) delete process.env.TZ; else process.env.TZ = previous;
    }
  });
});
