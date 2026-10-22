import cors from "cors";
import express, { type ErrorRequestHandler, type RequestHandler } from "express";
import multer from "multer";
import { z } from "zod";
import { createUserStore, type ResumeVersion } from "./store.js";
import { AuthStore, publicUser } from "./auth.js";
import { createRecruiterRouter, createRecruiterStore } from "./routes/recruiter.js";
import { createApplicationRouter, createApplicationStore } from "./applications.js";
import { profileRouter } from "./routes/profile.js";
import { resumesRouter } from "./routes/resumes.js";

const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const ALLOWED_RESUME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_RESUME_BYTES },
  fileFilter: (_request, file, callback) => {
    if (!ALLOWED_RESUME_TYPES.has(file.mimetype)) {
      callback(new Error("Only PDF and DOCX resumes are accepted."));
      return;
    }
    callback(null, true);
  }
});

type ApplicationResumeVersion = ResumeVersion & { resumeId: string; content: Buffer };

export const createApp = (auth = new AuthStore(), dataDirectory?: string) => {
  const stores = new Map<string, ReturnType<typeof createUserStore>>();
  const recruiterStore = createRecruiterStore();
  const applicationStore = createApplicationStore(recruiterStore);
  const attempts = new Map<string, { count: number; until: number }>();
  const app = express();
  app.use(cors({ origin: "http://localhost:5173", credentials: true }));
  app.use((req, res, next) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.headers.origin && req.headers.origin !== "http://localhost:5173") {
      res.status(403).json({ error: "Origin not allowed." });
      return;
    }
    next();
  });
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok", service: "careerconnect-profile-resume" });
  });

  app.get("/api/jobs", (request, response) => {
    const query = String(request.query.keyword ?? "").trim().toLocaleLowerCase();
    const location = String(request.query.location ?? "").trim().toLocaleLowerCase();
    const category = String(request.query.category ?? "").trim().toLocaleLowerCase();
    const jobs = recruiterStore.listActive().filter(job =>
      (!query || `${job.title} ${job.companyName} ${job.description}`.toLocaleLowerCase().includes(query)) &&
      (!location || job.location.toLocaleLowerCase().includes(location)) &&
      (!category || job.category.toLocaleLowerCase().includes(category))
    );
    response.json(jobs.map(({ ownerId: _ownerId, ...job }) => job));
  });
  app.get("/api/jobs/:jobId", (request, response) => {
    const job = recruiterStore.findActive(request.params.jobId);
    if (!job) {
      response.status(404).json({ error: "Job posting not found." });
      return;
    }
    const { ownerId: _ownerId, ...publicJob } = job;
    response.json(publicJob);
  });

  const credentials = z.object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(8).max(128)
  });
  const registration = credentials.extend({
    fullName: z.string().trim().min(2).max(80),
    role: z.enum(["job_seeker", "recruiter"]).optional().default("job_seeker"),
    companyName: z.string().trim().min(2).max(120).optional()
  }).superRefine((value, context) => {
    if (value.role === "recruiter" && !value.companyName) {
      context.addIssue({ code: "custom", path: ["companyName"], message: "Company name is required for recruiter accounts." });
    }
  });
  const token = (cookie?: string) => cookie?.split(";")
    .map(value => value.trim())
    .find(value => value.startsWith("careerconnect_session="))
    ?.slice("careerconnect_session=".length) ?? "";
  const cookieOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/"
  };

  app.use("/api/auth", (req, res, next) => {
    if (req.method !== "POST" || req.path === "/logout") {
      next();
      return;
    }
    const now = Date.now();
    for (const [key, value] of attempts) {
      if (value.until <= now) attempts.delete(key);
    }
    const key = req.ip ?? "local";
    const value = attempts.get(key) ?? { count: 0, until: now + 60000 };
    value.count++;
    attempts.set(key, value);
    if (value.count > 20) {
      res.status(429).json({ error: "Too many attempts. Try again in a minute." });
      return;
    }
    next();
  });

  app.post("/api/auth/register", async (req, res) => {
    const parsed = registration.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Enter a name, valid email, password of 8–128 characters, and a valid account type." });
      return;
    }
    const { fullName, email, password, role, companyName } = parsed.data;
    const account = await auth.register(fullName, email, password, role, companyName);
    if (!account) {
      res.status(409).json({ error: "An account with this email already exists." });
      return;
    }
    auth.logout(token(req.headers.cookie));
    res.cookie("careerconnect_session", auth.session(account.id), { ...cookieOptions, maxAge: 28800000 });
    res.status(201).json(publicUser(account));
  });

  app.post("/api/auth/login", async (req, res) => {
    const parsed = credentials.safeParse(req.body);
    const account = parsed.success ? await auth.login(parsed.data.email, parsed.data.password) : null;
    if (!account) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }
    auth.logout(token(req.headers.cookie));
    res.cookie("careerconnect_session", auth.session(account.id), { ...cookieOptions, maxAge: 28800000 });
    res.json(publicUser(account));
  });
  app.post("/api/auth/logout", (req, res) => {
    auth.logout(token(req.headers.cookie));
    res.clearCookie("careerconnect_session", cookieOptions).status(204).send();
  });
  app.get("/api/auth/me", (req, res) => {
    const account = auth.user(token(req.headers.cookie));
    if (!account) {
      res.status(401).json({ error: "Please log in." });
      return;
    }
    res.json(publicUser(account));
  });

  app.use("/api", (req, res, next) => {
    const account = auth.user(token(req.headers.cookie));
    if (!account) {
      res.status(401).json({ error: "Please log in." });
      return;
    }
    res.locals.account = account;
    let userStores = stores.get(account.id);
    if (!userStores) {
      userStores = createUserStore(account.id, account.fullName, dataDirectory);
      stores.set(account.id, userStores);
    }
    res.locals.stores = userStores;
    next();
  });

  const jobSeekerOnly: RequestHandler = (_request, response, next) => {
    if (response.locals.account.role !== "job_seeker") {
      response.status(403).json({ error: "Job seeker access is required." });
      return;
    }
    next();
  };

  app.get("/api/resumes/:id/versions/:versionId/content", (request, response, next) => {
    const account = response.locals.account;
    if (account.role !== "recruiter") {
      next();
      return;
    }
    const resumeId = String(request.params.id);
    const versionId = String(request.params.versionId);
    const candidateId = applicationStore.candidateForResume(account.id, resumeId, versionId);
    const version = candidateId && stores.get(candidateId)?.resumeStore.getVersion(resumeId, versionId);
    if (!version) {
      response.status(404).json({ error: "Resume version not found." });
      return;
    }
    response.type(version.version.mimeType)
      .attachment(version.version.originalName)
      .set("X-Content-Type-Options", "nosniff")
      .set("Cache-Control", "private, no-store")
      .send(version.content);
  });

  app.use("/api/profile", jobSeekerOnly, profileRouter);
  app.delete("/api/resumes/:id", jobSeekerOnly, (request, response, next) => {
    if (applicationStore.isResumeReferenced(String(request.params.id))) {
      response.status(409).json({ error: "This resume is attached to an application and cannot be removed." });
      return;
    }
    next();
  });
  app.use("/api/resumes", jobSeekerOnly, resumesRouter);

  app.use("/api", createApplicationRouter(
    recruiterStore,
    applicationStore,
    (candidateId, resumeId, versionId): ApplicationResumeVersion | undefined => {
      const stored = stores.get(candidateId)?.resumeStore.getVersion(resumeId, versionId);
      return stored ? { ...stored.version, resumeId, content: stored.content } : undefined;
    },
    candidateId => stores.get(candidateId)?.profileStore.get()
  ));
  app.use("/api/recruiter", createRecruiterRouter(recruiterStore, applicationStore));

  const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      response.status(413).json({ error: "Resume must be 5 MB or smaller." });
      return;
    }
    if (error instanceof Error && error.message === "Only PDF and DOCX resumes are accepted.") {
      response.status(400).json({ error: error.message });
      return;
    }
    if (error instanceof SyntaxError) {
      response.status(400).json({ error: "Invalid JSON." });
      return;
    }
    response.status(500).json({ error: "Something went wrong. Please try again." });
  };
  app.use(errorHandler);

  return app;
};
