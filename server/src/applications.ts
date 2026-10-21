import { randomUUID } from "node:crypto";
import { Router, type RequestHandler } from "express";
import { z } from "zod";
import type { Profile, ResumeVersion } from "./store.js";
import type { RecruiterApplication, RecruiterJob } from "./routes/recruiter.js";

export type ApplicationStatus = RecruiterApplication["status"];
type ApplicationResumeVersion = ResumeVersion & { resumeId: string; content: Buffer };

type ApplicationRecord = RecruiterApplication & {
  candidateId: string;
  jobId: string;
  coverLetter?: string;
  history: Array<{ status: ApplicationStatus; changedAt: string; changedBy: string }>;
};

type JobLookup = {
  listActive(): RecruiterJob[];
  find(id: string): RecruiterJob | undefined;
  findActive(id: string): RecruiterJob | undefined;
};

export const createApplicationStore = (jobs: JobLookup) => {
  const records: ApplicationRecord[] = [];
  return {
    listForJob: async (jobId: string): Promise<RecruiterApplication[]> =>
      records.filter(application => application.jobId === jobId).map(({ candidateId: _candidateId, jobId: _jobId, history: _history, ...application }) => ({ ...application, candidate: { ...application.candidate }, resume: { ...application.resume } })),
    listForCandidate: (candidateId: string) =>
      records.filter(application => application.candidateId === candidateId).map(application => publicApplication(application)),
    create: (input: {
      candidateId: string;
      candidate: Pick<Profile, "fullName" | "location">;
      job: RecruiterJob;
      resume: ApplicationResumeVersion;
      coverLetter?: string;
    }) => {
      if (records.some(application => application.candidateId === input.candidateId && application.jobId === input.job.id)) {
        return null;
      }
      const submittedAt = new Date().toISOString();
      const id = randomUUID();
      records.unshift({
        id,
        jobId: input.job.id,
        candidateId: input.candidateId,
        candidate: { fullName: input.candidate.fullName, location: input.candidate.location },
        resume: { id: input.resume.resumeId, versionId: input.resume.id, originalName: input.resume.originalName },
        ...(input.coverLetter ? { coverLetter: input.coverLetter } : {}),
        status: "Applied",
        submittedAt,
        history: [{ status: "Applied", changedAt: submittedAt, changedBy: input.candidateId }]
      });
      return { id, status: "Applied" as const, submittedAt, confirmation: "Application submitted." };
    },
    findForCandidate: (id: string, candidateId: string) =>
      records.find(application => application.id === id && application.candidateId === candidateId),
    findForRecruiter: (id: string, recruiterId: string) => {
      const application = records.find(record => record.id === id);
      const job = application && jobs.find(application.jobId);
      return job?.ownerId === recruiterId ? application : undefined;
    },
    candidateForResume: (recruiterId: string, resumeId: string, versionId: string) => {
      const application = records.find(application => {
        const job = jobs.find(application.jobId);
        return job?.ownerId === recruiterId &&
          application.resume.id === resumeId &&
          application.resume.versionId === versionId;
      });
      return application?.candidateId;
    },
    isResumeReferenced: (resumeId: string) =>
      records.some(application => application.resume.id === resumeId),
    updateStatus: (id: string, recruiterId: string, status: ApplicationStatus) => {
      const application = records.find(record => record.id === id);
      if (!application || jobs.find(application.jobId)?.ownerId !== recruiterId) return undefined;
      const changedAt = new Date().toISOString();
      application.status = status;
      application.history.push({ status, changedAt, changedBy: recruiterId });
      return publicApplication(application);
    }
  };
};

const publicApplication = (application: ApplicationRecord) => ({
  id: application.id,
  jobId: application.jobId,
  candidate: { ...application.candidate },
  resume: { ...application.resume },
  ...(application.coverLetter ? { coverLetter: application.coverLetter } : {}),
  status: application.status,
  submittedAt: application.submittedAt,
  history: application.history.map(entry => ({ ...entry }))
});

const applicationSchema = z.object({
  resumeId: z.string().min(1),
  resumeVersionId: z.string().min(1),
  coverLetter: z.string().trim().max(5000).optional()
}).strict();

const statusSchema = z.object({
  status: z.enum(["Applied", "Under Review", "Interview", "Offered", "Rejected"])
}).strict();

const jobSeekerOnly: RequestHandler = (_request, response, next) => {
  if (response.locals.account.role !== "job_seeker") {
    response.status(403).json({ error: "Job seeker access is required." });
    return;
  }
  next();
};

export const createApplicationRouter = (
  jobs: JobLookup,
  applications: ReturnType<typeof createApplicationStore>,
  getResume: (candidateId: string, resumeId: string, versionId: string) => ApplicationResumeVersion | undefined,
  getProfile: (candidateId: string) => Profile | undefined
) => {
  const router = Router();

  router.post("/jobs/:jobId/applications", jobSeekerOnly, (request, response) => {
    const parsed = applicationSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Choose a valid owned resume version before applying." });
      return;
    }
    const job = jobs.findActive(String(request.params.jobId));
    if (!job) {
      response.status(404).json({ error: "Active job posting not found." });
      return;
    }
    const candidateId = response.locals.account.id as string;
    const resume = getResume(candidateId, parsed.data.resumeId, parsed.data.resumeVersionId);
    const profile = getProfile(candidateId);
    if (!resume || !profile) {
      response.status(404).json({ error: "Resume version not found." });
      return;
    }
    const application = applications.create({
      candidateId,
      candidate: { fullName: profile.fullName, location: profile.location },
      job,
      resume,
      coverLetter: parsed.data.coverLetter
    });
    if (!application) {
      response.status(409).json({ error: "You have already applied to this posting." });
      return;
    }
    response.status(201).json(application);
  });

  router.get("/applications", jobSeekerOnly, (request, response) => {
    response.json(applications.listForCandidate(response.locals.account.id as string));
  });

  router.get("/applications/:applicationId", (request, response) => {
    const account = response.locals.account;
    const applicationId = String(request.params.applicationId);
    const application = account.role === "recruiter"
      ? applications.findForRecruiter(applicationId, account.id)
      : applications.findForCandidate(applicationId, account.id);
    if (!application) {
      response.status(404).json({ error: "Application not found." });
      return;
    }
    response.json(publicApplication(application));
  });

  router.patch("/applications/:applicationId/status", (request, response) => {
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
    const updated = applications.updateStatus(String(request.params.applicationId), account.id, parsed.data.status);
    if (!updated) {
      response.status(404).json({ error: "Application not found." });
      return;
    }
    response.json(updated);
  });

  return router;
};
