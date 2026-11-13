import { Router } from "express";
import { z } from "zod";
import type { Database } from "../database.js";
import { APPLICATION_STATUSES, ApplicationRepository } from "../repositories/applications.js";
import { ApplicationTracking } from "../repositories/applicationTracking.js";
import { ApplicationAnalytics } from "../repositories/applicationAnalytics.js";
import type { JobRepository } from "../repositories/jobs.js";

const applySchema = z.object({
  resumeId: z.uuid(),
  resumeVersionId: z.uuid(),
  coverLetter: z.string().trim().max(5000).optional()
}).strict();

const statusSchema = z.object({ status: z.enum(APPLICATION_STATUSES) }).strict();
const uuid = z.uuid();

/** #42 routes. Mounted under /api after the login middleware, so res.locals.account is set. */
export const createApplicationsRouter = (db: Database, jobs: JobRepository) => {
  const repository = new ApplicationRepository(db);
  const tracking = new ApplicationTracking(db);
  const router = Router();

  router.post("/jobs/:jobId/applications", async (request, response) => {
    const { account, stores } = response.locals;
    if (account.role !== "job_seeker") {
      response.status(403).json({ error: "Only job seekers can apply to jobs." });
      return;
    }
    const parsed = applySchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Choose one of your resumes before applying." });
      return;
    }
    const jobId = String(request.params.jobId);
    const job = uuid.safeParse(jobId).success ? await jobs.findActive(jobId) : null;
    if (!job) {
      response.status(404).json({ error: "This job posting is closed, past its application deadline, or does not exist." });
      return;
    }
    // getVersion only finds versions of this account's own, non-removed resumes.
    if (!await stores.resumeStore.getVersion(parsed.data.resumeId, parsed.data.resumeVersionId)) {
      response.status(404).json({ error: "Resume version not found." });
      return;
    }
    const duplicate = async () => {
      const existingId = await tracking.findExisting(account.id, jobId);
      response.status(409).json({ error: "You have already applied to this job.", code: "duplicate", applicationId: existingId });
    };
    if (await tracking.findExisting(account.id, jobId)) { await duplicate(); return; }
    const created = await repository.submit({
      candidateId: account.id,
      jobId,
      resumeVersionId: parsed.data.resumeVersionId,
      today: jobs.today(),
      ...(parsed.data.coverLetter ? { coverLetter: parsed.data.coverLetter } : {})
    });
    // Checks above passed, so a null here means a simultaneous duplicate request won.
    if (!created) { await duplicate(); return; }
    response.status(201).json({
      id: created.id,
      status: created.status,
      submittedAt: created.submittedAt,
      confirmation: `Application submitted. Your application ID is ${created.id}.`
    });
  });

  router.get("/applications", async (_request, response) => {
    response.json(await tracking.listForCandidate(response.locals.account.id));
  });

  // Keep the static analytics path ahead of the existing application-ID route.
  router.get("/applications/analytics", async (request, response) => {
    if (response.locals.account.role !== "job_seeker") {
      response.status(403).json({ error: "Analytics is available to job seekers only." });
      return;
    }
    const parsed = z.object({
      range: z.enum(["30d", "90d", "365d", "all"]).default("30d"),
      status: z.enum(APPLICATION_STATUSES).optional(),
      page: z.coerce.number().int().min(1).max(1000000).default(1)
    }).strict().safeParse(request.query);
    if (!parsed.success) {
      response.status(400).json({ error: "Use range 30d, 90d, 365d or all, an existing status, and a positive page." });
      return;
    }
    response.set("Cache-Control", "private, no-store");
    response.json(await new ApplicationAnalytics(db).get(response.locals.account.id, parsed.data));
  });

  router.get("/applications/:id", async (request, response) => {
    const id = String(request.params.id);
    const application = uuid.safeParse(id).success ? await tracking.findForViewer(id, response.locals.account.id) : undefined;
    if (!application) {
      response.status(404).json({ error: "Application not found." });
      return;
    }
    response.json(application);
  });

  router.patch("/applications/:id/status", async (request, response) => {
    const parsed = statusSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: `Status must be one of: ${APPLICATION_STATUSES.join(", ")}.` });
      return;
    }
    const id = String(request.params.id);
    if (!uuid.safeParse(id).success) { response.status(404).json({ error: "Application not found." }); return; }
    const result = await tracking.updateStatus(id, response.locals.account.id, parsed.data.status);
    if (result.ok) { response.json(result.application); return; }
    if (result.reason === "forbidden") {
      response.status(403).json({ error: "Only the recruiter for this job can change its status." });
    } else if (result.reason === "same_status") {
      response.status(409).json({ error: "The application already has this status.", code: "same_status" });
    } else {
      response.status(404).json({ error: "Application not found." });
    }
  });

  return router;
};
