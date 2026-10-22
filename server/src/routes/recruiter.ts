import { randomUUID } from "node:crypto";
import { Router, type RequestHandler } from "express";
import { z } from "zod";

export type JobStatus = "active" | "closed";
export type RecruiterJob = {
  id: string;
  ownerId: string;
  title: string;
  companyName: string;
  description: string;
  location: string;
  category: string;
  workplaceType: "Remote" | "Hybrid" | "On-site";
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
};

export type RecruiterApplication = {
  id: string;
  candidate: { fullName: string; location?: string };
  resume: { id: string; versionId: string; originalName: string };
  status: "Applied" | "Under Review" | "Interview" | "Offered" | "Rejected";
  submittedAt: string;
};

export interface RecruiterApplicationService {
  listForJob(jobId: string): Promise<RecruiterApplication[]>;
}

export const createRecruiterStore = () => {
  let jobs: RecruiterJob[] = [];
  return {
    listForOwner: (ownerId: string) => jobs.filter(job => job.ownerId === ownerId).map(job => ({ ...job })),
    listActive: () => jobs.filter(job => job.status === "active").map(job => ({ ...job })),
    find: (id: string) => jobs.find(job => job.id === id),
    findActive: (id: string) => jobs.find(job => job.id === id && job.status === "active"),
    findOwned: (ownerId: string, id: string) => jobs.find(job => job.id === id && job.ownerId === ownerId),
    deleteOwned: (ownerId: string, id: string) => {
      const index = jobs.findIndex(job => job.id === id && job.ownerId === ownerId);
      if (index === -1) return false;
      jobs.splice(index, 1);
      return true;
    },
    create: (ownerId: string, fields: JobFields): RecruiterJob => {
      const now = new Date().toISOString();
      const job = { id: randomUUID(), ownerId, ...fields, status: "active" as const, createdAt: now, updatedAt: now };
      jobs = [job, ...jobs];
      return { ...job };
    },
    update: (job: RecruiterJob, fields: Partial<JobFields & { status: JobStatus }>): RecruiterJob => {
      Object.assign(job, fields, { updatedAt: new Date().toISOString() });
      return { ...job };
    }
  };
};

type JobFields = {
  title: string;
  companyName: string;
  description: string;
  location: string;
  category: string;
  workplaceType: "Remote" | "Hybrid" | "On-site";
};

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

const safeJob = ({ ownerId: _ownerId, ...job }: RecruiterJob) => job;

const recruiterOnly: RequestHandler = (_request, response, next) => {
  if (response.locals.account.role !== "recruiter") {
    response.status(403).json({ error: "Recruiter access is required." });
    return;
  }
  next();
};

export const createRecruiterRouter = (
  store: ReturnType<typeof createRecruiterStore>,
  applications: RecruiterApplicationService
) => {
  const router = Router();
  router.use(recruiterOnly);

  router.get("/jobs", async (_request, response) => {
    const ownerId = response.locals.account.id;
    const jobs = await Promise.all(store.listForOwner(ownerId).map(async job => ({
      ...safeJob(job),
      applicantCount: (await applications.listForJob(job.id)).length
    })));
    response.json(jobs);
  });

  router.post("/jobs", (request, response) => {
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
    const ownerId = response.locals.account.id;
    response.status(201).json({
      ...safeJob(store.create(ownerId, { ...parsed.data, companyName })),
      applicantCount: 0
    });
  });

  router.patch("/jobs/:jobId", async (request, response) => {
    const ownerId = response.locals.account.id;
    const job = store.findOwned(ownerId, request.params.jobId);
    if (!job) {
      response.status(404).json({ error: "Job posting not found." });
      return;
    }
    const parsed = patchSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Provide valid posting fields or an active/closed status." });
      return;
    }
    response.json({
      ...safeJob(store.update(job, parsed.data)),
      applicantCount: (await applications.listForJob(job.id)).length
    });
  });

  router.delete("/jobs/:jobId", async (request, response) => {
    const ownerId = response.locals.account.id;
    if (!store.findOwned(ownerId, request.params.jobId)) {
      response.status(404).json({ error: "Job posting not found." });
      return;
    }
    if ((await applications.listForJob(request.params.jobId)).length > 0) {
      response.status(409).json({ error: "This posting has applicants and cannot be deleted. Close it to preserve application records." });
      return;
    }
    if (!store.deleteOwned(ownerId, request.params.jobId)) {
      response.status(404).json({ error: "Job posting not found." });
      return;
    }
    response.status(204).send();
  });

  router.get("/jobs/:jobId/applications", async (request, response) => {
    const ownerId = response.locals.account.id;
    if (!store.findOwned(ownerId, request.params.jobId)) {
      response.status(404).json({ error: "Job posting not found." });
      return;
    }
    response.json(await applications.listForJob(request.params.jobId));
  });

  return router;
};
