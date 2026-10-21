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
};

const fields = {
  title: z.string().trim().min(2).max(120),
  companyName: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(5000),
  location: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80)
};

const createSchema = z.object(fields).strict();
const patchSchema = z.object({
  title: fields.title.optional(),
  companyName: fields.companyName.optional(),
  description: fields.description.optional(),
  location: fields.location.optional(),
  category: fields.category.optional(),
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

  router.get("/jobs", (_request, response) => {
    const ownerId = response.locals.account.id;
    response.json(store.listForOwner(ownerId).map(safeJob));
  });

  router.post("/jobs", (request, response) => {
    const parsed = createSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Enter a valid title, company, description, location, and category." });
      return;
    }
    const ownerId = response.locals.account.id;
    response.status(201).json(safeJob(store.create(ownerId, parsed.data)));
  });

  router.patch("/jobs/:jobId", (request, response) => {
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
    response.json(safeJob(store.update(job, parsed.data)));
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
