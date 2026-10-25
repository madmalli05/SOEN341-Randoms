import { Router, type RequestHandler } from "express";
import { z } from "zod";
import type { ApplicationTracking } from "../repositories/applicationTracking.js";
import type { JobInput, JobRepository, JobUpdate } from "../repositories/jobs.js";

const fields = {
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(5000),
  location: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  workplaceType: z.enum(["Remote", "Hybrid", "On-site"])
};

const createSchema = z.object(fields).strict();
const patchSchema = z.object({
  title: fields.title.optional(),
  description: fields.description.optional(),
  location: fields.location.optional(),
  category: fields.category.optional(),
  workplaceType: fields.workplaceType.optional(),
  status: z.enum(["active", "closed"]).optional()
}).strict().refine(value => Object.keys(value).length > 0, "Provide at least one field to update.");

const publicJob = ({ ownerId: _ownerId, ...job }: Awaited<ReturnType<JobRepository["create"]>>) => job;

const recruiterOnly: RequestHandler = (_request, response, next) => {
  if (response.locals.account.role !== "recruiter") {
    response.status(403).json({ error: "Recruiter access is required." });
    return;
  }
  next();
};

export const createRecruiterRouter = (jobs: JobRepository, applications: ApplicationTracking) => {
  const router = Router();
  router.use(recruiterOnly);

  router.get("/jobs", async (_request, response) => {
    const ownerId = response.locals.account.id;
    const ownedJobs = await jobs.listForOwner(ownerId);
    const result = await Promise.all(ownedJobs.map(async job => ({
      ...publicJob(job),
      applicantCount: (await applications.listForJob(job.id, ownerId)).length
    })));
    response.json(result);
  });

  router.post("/jobs", async (request, response) => {
    const companyName = response.locals.account.companyName?.trim();
    if (!companyName) {
      response.status(400).json({ error: "A company name is required on the recruiter account before creating postings." });
      return;
    }
    const parsed = createSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Enter a valid title, description, location, category, and workplace type. Company name comes from your recruiter account." });
      return;
    }
    const input: JobInput = { ...parsed.data, companyName };
    const job = await jobs.create(response.locals.account.id, input);
    response.status(201).json({ ...publicJob(job), applicantCount: 0 });
  });

  router.patch("/jobs/:jobId", async (request, response) => {
    const ownerId = response.locals.account.id;
    const current = await jobs.findOwned(ownerId, String(request.params.jobId));
    if (!current) {
      response.status(404).json({ error: "Job posting not found." });
      return;
    }
    const parsed = patchSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Provide valid posting fields or an active/closed status." });
      return;
    }
    const fields: JobUpdate = parsed.data;
    const updated = await jobs.updateOwned(ownerId, current.id, fields);
    if (!updated) {
      response.status(404).json({ error: "Job posting not found." });
      return;
    }
    response.json({
      ...publicJob(updated),
      applicantCount: (await applications.listForJob(updated.id, ownerId)).length
    });
  });

  router.delete("/jobs/:jobId", async (request, response) => {
    const ownerId = response.locals.account.id;
    const jobId = String(request.params.jobId);
    if (!await jobs.findOwned(ownerId, jobId)) {
      response.status(404).json({ error: "Job posting not found." });
      return;
    }
    if ((await applications.listForJob(jobId, ownerId)).length > 0) {
      response.status(409).json({ error: "This posting has applicants and cannot be deleted. Close it to preserve application records." });
      return;
    }
    if (!await jobs.deleteOwned(ownerId, jobId)) {
      response.status(404).json({ error: "Job posting not found." });
      return;
    }
    response.status(204).send();
  });

  router.get("/jobs/:jobId/applications", async (request, response) => {
    const ownerId = response.locals.account.id;
    const jobId = String(request.params.jobId);
    if (!await jobs.findOwned(ownerId, jobId)) {
      response.status(404).json({ error: "Job posting not found." });
      return;
    }
    response.json(await applications.listForJob(jobId, ownerId));
  });

  return router;
};
