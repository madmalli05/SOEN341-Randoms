import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { APPLICATION_STATUSES, ApplicationRepository } from "./repositories/applications.js";
import type { JobRepository } from "./repositories/jobs.js";

const applicationSchema = z.object({
  resumeId: z.uuid(),
  resumeVersionId: z.uuid(),
  coverLetter: z.string().trim().max(5000).optional()
}).strict();

const statusSchema = z.object({
  status: z.enum(APPLICATION_STATUSES)
}).strict();

const jobSeekerOnly: RequestHandler = (_request, response, next) => {
  if (response.locals.account.role !== "job_seeker") {
    response.status(403).json({ error: "Job seeker access is required." });
    return;
  }
  next();
};

export const createApplicationRouter = (
  jobs: JobRepository,
  applications: ApplicationRepository
) => {
  const router = Router();

  router.post("/jobs/:jobId/applications", jobSeekerOnly, async (request, response) => {
    const parsed = applicationSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Choose a valid owned resume version before applying." });
      return;
    }
    const job = await jobs.findActive(String(request.params.jobId));
    if (!job) {
      response.status(404).json({ error: "Active job posting not found." });
      return;
    }
    const account = response.locals.account;
    const resume = await response.locals.stores.resumeStore.getVersion(parsed.data.resumeId, parsed.data.resumeVersionId);
    if (!resume) {
      response.status(404).json({ error: "Resume version not found." });
      return;
    }
    const application = await applications.submit({
      candidateId: account.id,
      jobId: job.id,
      resumeVersionId: parsed.data.resumeVersionId,
      coverLetter: parsed.data.coverLetter
    });
    if (!application) {
      response.status(409).json({ error: "You have already applied to this posting." });
      return;
    }
    response.status(201).json({ ...application, confirmation: "Application submitted." });
  });

  router.get("/applications", jobSeekerOnly, async (_request, response) => {
    response.json(await applications.listForCandidateDetails(response.locals.account.id));
  });

  router.get("/applications/:applicationId", async (request, response) => {
    const account = response.locals.account;
    const id = String(request.params.applicationId);
    const application = account.role === "recruiter"
      ? await applications.findForRecruiter(id, account.id)
      : await applications.findForCandidate(id, account.id);
    if (!application) {
      response.status(404).json({ error: "Application not found." });
      return;
    }
    response.json(application);
  });

  router.patch("/applications/:applicationId/status", async (request, response) => {
    const account = response.locals.account;
    if (account.role !== "recruiter") {
      response.status(403).json({ error: "Recruiter access is required." });
      return;
    }
    const parsed = statusSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Choose a valid application status." });
      return;
    }
    const updated = await applications.updateStatus(String(request.params.applicationId), account.id, parsed.data.status);
    if (!updated) {
      response.status(404).json({ error: "Application not found." });
      return;
    }
    response.json(updated);
  });

  return router;
};
