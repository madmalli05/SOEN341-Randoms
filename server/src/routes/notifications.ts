import { Router, type RequestHandler } from "express";
import { z } from "zod";
import type { JobRepository } from "../repositories/jobs.js";
import { NotificationRepository } from "../repositories/notifications.js";
import type { Database } from "../database.js";

const uuid = z.uuid();
const listQuery = z.object({ filter: z.enum(["all", "unread"]).default("all") }).strict();
const readBody = z.object({ read: z.boolean() }).strict();
const preferencesBody = z.object({ deadlineReminders: z.boolean() }).strict();

const jobSeekerOnly: RequestHandler = (_request, response, next) => {
  if (response.locals.account.role !== "job_seeker") {
    response.status(403).json({ error: "Deadline reminders are available to job seekers." });
    return;
  }
  next();
};

/** #93 routes, mounted under /api after login. Every query is scoped to the signed-in recipient. */
export const createNotificationsRouter = (db: Database, jobs: JobRepository) => {
  const notifications = new NotificationRepository(db);
  const router = Router();

  router.get("/notifications", async (request, response) => {
    const parsed = listQuery.safeParse(request.query);
    if (!parsed.success) {
      response.status(400).json({ error: "Use filter=all or filter=unread." });
      return;
    }
    const { account } = response.locals;
    if (account.role === "job_seeker") await notifications.evaluateDeadlineReminders(account.id, jobs.today());
    response.set("Cache-Control", "private, no-store");
    response.json(await notifications.list(account.id, jobs.clock(), jobs.today(), { unreadOnly: parsed.data.filter === "unread" }));
  });

  router.get("/notifications/unread-count", async (_request, response) => {
    const { account } = response.locals;
    if (account.role === "job_seeker") await notifications.evaluateDeadlineReminders(account.id, jobs.today());
    response.set("Cache-Control", "private, no-store");
    response.json({ unreadCount: await notifications.unreadCount(account.id, jobs.clock()) });
  });

  router.post("/notifications/read-all", async (_request, response) => {
    await notifications.markAllRead(response.locals.account.id);
    response.status(204).send();
  });

  router.get("/notifications/preferences", async (_request, response) => {
    response.json(await notifications.preferences(response.locals.account.id));
  });

  router.put("/notifications/preferences", async (request, response) => {
    const parsed = preferencesBody.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Send { \"deadlineReminders\": true | false }." });
      return;
    }
    response.json(await notifications.updatePreferences(response.locals.account.id, parsed.data));
  });

  router.patch("/notifications/:id", async (request, response) => {
    const parsed = readBody.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Send { \"read\": true | false }." });
      return;
    }
    const id = String(request.params.id);
    if (!uuid.safeParse(id).success || !await notifications.setRead(response.locals.account.id, id, parsed.data.read)) {
      response.status(404).json({ error: "Notification not found." });
      return;
    }
    response.status(204).send();
  });

  router.delete("/notifications/:id", async (request, response) => {
    const id = String(request.params.id);
    if (!uuid.safeParse(id).success || !await notifications.dismiss(response.locals.account.id, id)) {
      response.status(404).json({ error: "Notification not found." });
      return;
    }
    response.status(204).send();
  });

  // Per-posting deadline reminder opt-in for job seekers. Only postings that still accept applications qualify.
  router.get("/jobs/:jobId/reminder", jobSeekerOnly, async (request, response) => {
    const jobId = String(request.params.jobId);
    const job = uuid.safeParse(jobId).success ? await jobs.findActive(jobId) : null;
    if (!job) { response.status(404).json({ error: "Active job posting not found." }); return; }
    response.json({ enabled: await notifications.hasReminder(response.locals.account.id, jobId), deadline: job.deadline ?? null });
  });

  router.put("/jobs/:jobId/reminder", jobSeekerOnly, async (request, response) => {
    const jobId = String(request.params.jobId);
    const job = uuid.safeParse(jobId).success ? await jobs.findActive(jobId) : null;
    if (!job) { response.status(404).json({ error: "Active job posting not found." }); return; }
    if (!job.deadline) { response.status(409).json({ error: "This posting has no application deadline to remind you about." }); return; }
    await notifications.setReminder(response.locals.account.id, jobId, true);
    response.json({ enabled: true, deadline: job.deadline });
  });

  router.delete("/jobs/:jobId/reminder", jobSeekerOnly, async (request, response) => {
    const jobId = String(request.params.jobId);
    if (uuid.safeParse(jobId).success) await notifications.setReminder(response.locals.account.id, jobId, false);
    response.status(204).send();
  });

  return router;
};
