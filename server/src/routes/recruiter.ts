import { Router, type RequestHandler } from "express";
import { z } from "zod";
import { APPLICATION_STATUSES } from "../repositories/applications.js";
import type { ApplicationTracking } from "../repositories/applicationTracking.js";
import type { JobInput, JobRepository, JobUpdate } from "../repositories/jobs.js";

const isCalendarDate = (value: string) => {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const fields = {
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(5000),
  location: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  workplaceType: z.enum(["Remote", "Hybrid", "On-site"]),
  // Last day to apply, Montreal time. Range is checked against the repository clock in the handlers.
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(isCalendarDate)
};

const fieldMessages: Record<string, string> = {
  title: "Title must be 2–120 characters.",
  description: "Description must be 10–5000 characters.",
  location: "Location must be 2–120 characters.",
  category: "Category must be 2–80 characters.",
  workplaceType: "Workplace type must be Remote, Hybrid, or On-site.",
  deadline: "Deadline must be a valid date (YYYY-MM-DD) from today up to one year ahead, Montreal time.",
  status: "Status must be active or closed."
};

/** 400 body that names each invalid field so the recruiter knows exactly what to fix. */
const validationError = (invalid: string[]) => {
  const names = [...new Set(invalid)];
  const unknown = names.filter(name => !fieldMessages[name]);
  const fields = Object.fromEntries(names.filter(name => fieldMessages[name]).map(name => [name, fieldMessages[name]]));
  const parts = Object.values(fields);
  if (unknown.some(Boolean)) parts.push(`Unsupported field(s): ${unknown.filter(Boolean).join(", ")}.`);
  if (!parts.length) parts.push("Provide at least one field to update.");
  return { error: parts.join(" "), fields };
};

const addDays = (date: string, days: number) => {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
};
/** A deadline must fall between today and one year from today (Montreal calendar dates). */
const deadlineInRange = (deadline: string, today: string) => deadline >= today && deadline <= addDays(today, 366);

/** Every invalid field at once: schema problems plus a well-formed deadline outside the allowed range. */
const invalidFields = (result: z.ZodSafeParseResult<unknown>, body: unknown, today: string, unchangedDeadline?: string) => {
  const names = result.success ? [] : result.error.issues.map(issue => String(issue.path[0] ?? ""));
  const deadline = (body as { deadline?: unknown } | null)?.deadline;
  if (typeof deadline === "string" && fields.deadline.safeParse(deadline).success
    && deadline !== unchangedDeadline && !deadlineInRange(deadline, today)) names.push("deadline");
  return names;
};

const createSchema = z.object(fields).strict();
const patchSchema = z.object({
  title: fields.title.optional(),
  description: fields.description.optional(),
  location: fields.location.optional(),
  category: fields.category.optional(),
  workplaceType: fields.workplaceType.optional(),
  deadline: fields.deadline.optional(),
  status: z.enum(["active", "closed"]).optional()
}).strict().refine(value => Object.keys(value).length > 0, "Provide at least one field to update.");

const applicantFilters = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  from: fields.deadline.optional(),
  to: fields.deadline.optional()
}).strict().refine(value => !value.from || !value.to || value.from <= value.to);

type JobRow = Awaited<ReturnType<JobRepository["create"]>>;
/** A posting as the recruiter API returns it: everything except the internal owner ID (#114). */
const publicJob = (row: JobRow): Omit<JobRow, "ownerId"> => {
  const job: Partial<JobRow> = { ...row };
  delete job.ownerId;
  return job as Omit<JobRow, "ownerId">;
};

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
    const [ownedJobs, countsFor] = await Promise.all([jobs.listForOwner(ownerId), applications.statusCountsForOwner(ownerId)]);
    response.json(ownedJobs.map(job => {
      const statusCounts = countsFor(job.id);
      return { ...publicJob(job), applicantCount: Object.values(statusCounts).reduce((sum, count) => sum + count, 0), statusCounts };
    }));
  });

  router.post("/jobs", async (request, response) => {
    const companyName = response.locals.account.companyName?.trim();
    if (!companyName) {
      response.status(400).json({ error: "A company name is required on the recruiter account before creating postings." });
      return;
    }
    const parsed = createSchema.safeParse(request.body);
    const invalid = invalidFields(parsed, request.body, jobs.today());
    if (!parsed.success || invalid.length) {
      response.status(400).json(validationError(invalid));
      return;
    }
    const input: JobInput = { ...parsed.data, companyName };
    const job = await jobs.create(response.locals.account.id, input);
    response.status(201).json({ ...publicJob(job), applicantCount: 0, statusCounts: Object.fromEntries(APPLICATION_STATUSES.map(status => [status, 0])) });
  });

  router.patch("/jobs/:jobId", async (request, response) => {
    const ownerId = response.locals.account.id;
    const current = await jobs.findOwned(ownerId, String(request.params.jobId));
    if (!current) {
      response.status(404).json({ error: "Job posting not found." });
      return;
    }
    const today = jobs.today();
    const parsed = patchSchema.safeParse(request.body);
    const invalid = invalidFields(parsed, request.body, today, current.deadline);
    if (!parsed.success || invalid.length) {
      response.status(400).json(validationError(invalid));
      return;
    }
    // Reopening only makes sense if candidates can apply again; a passed deadline must be extended in the same request.
    const deadlineAfterUpdate = parsed.data.deadline ?? current.deadline;
    if (parsed.data.status === "active" && current.status === "closed" && deadlineAfterUpdate && deadlineAfterUpdate < today) {
      response.status(409).json({ error: "The application deadline has passed. Set a new deadline to reopen this posting.", code: "deadline_passed" });
      return;
    }
    const fields: JobUpdate = parsed.data;
    const updated = await jobs.updateOwned(ownerId, current.id, fields);
    if (!updated) {
      response.status(404).json({ error: "Job posting not found." });
      return;
    }
    const statusCounts = (await applications.statusCountsForOwner(ownerId))(updated.id);
    response.json({
      ...publicJob(updated),
      applicantCount: Object.values(statusCounts).reduce((sum, count) => sum + count, 0),
      statusCounts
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
    const filters = applicantFilters.safeParse(request.query);
    if (!filters.success) {
      response.status(400).json({ error: `Filter by status (${APPLICATION_STATUSES.join(", ")}) and/or submitted dates from/to as YYYY-MM-DD, with from on or before to.` });
      return;
    }
    response.json(await applications.listForJob(jobId, ownerId, filters.data));
  });

  return router;
};
