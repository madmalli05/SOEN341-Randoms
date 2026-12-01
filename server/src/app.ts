import cors from "cors";
import express, { type ErrorRequestHandler, type RequestHandler } from "express";
import multer from "multer";
import { z } from "zod";
import { AuthStore, publicUser } from "./auth.js";
import { database, type Database } from "./database.js";
import { ApplicationTracking } from "./repositories/applicationTracking.js";
import { JobRepository } from "./repositories/jobs.js";
import { createRecruiterRouter } from "./routes/recruiter.js";
import { createJobsRouter } from "./routes/jobs.js";
import { createMatchSuggestionsRouter, type MatchGenerator } from "./routes/matchSuggestions.js";
import { createApplicationsRouter } from "./routes/applications.js";
import { createNotificationsRouter } from "./routes/notifications.js";
import { profileRouter } from "./routes/profile.js";
import { recruiterProfileRouter } from "./routes/recruiterProfile.js";
import { createResumeFeedbackRouter, type FeedbackGenerator } from "./routes/resumeFeedback.js";
import { resumesRouter } from "./routes/resumes.js";
import { createUserStore } from "./store.js";

// now pins "today" for posting deadlines (#91); matchSuggestions (#92) and resumeFeedback (US-13) inject mocked AI providers.
export type AppOptions = { db?: Database; dataDirectory?: string; now?: () => Date; matchSuggestions?: MatchGenerator; resumeFeedback?: FeedbackGenerator };

export const createApp = (options: AppOptions = {}) => {
  const db = options.db ?? database();
  const auth = new AuthStore(db);
  const jobs = new JobRepository(db, options.now);
  const applicationTracking = new ApplicationTracking(db);
  const attempts = new Map<string, { count: number; until: number }>();
  const app = express();
  app.use(cors({ origin: "http://localhost:5173", credentials: true }));
  app.use((request, response, next) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method) && request.headers.origin && request.headers.origin !== "http://localhost:5173") {
      response.status(403).json({ error: "Origin not allowed." });
      return;
    }
    next();
  });
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", async (_request, response) => {
    await db.query("SELECT 1");
    response.json({ status: "ok", service: "careerconnect" });
  });
  app.use("/api/jobs", createJobsRouter(jobs));

  const credentials = z.object({
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(8).max(128)
  });
  const registration = credentials.extend({
    fullName: z.string().trim().min(2).max(80)
  }).strict();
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

  app.use("/api/auth", (request, response, next) => {
    if (request.method !== "POST" || request.path === "/logout") {
      next();
      return;
    }
    const now = Date.now();
    for (const [key, value] of attempts) {
      if (value.until <= now) attempts.delete(key);
    }
    const key = request.ip ?? "local";
    const value = attempts.get(key) ?? { count: 0, until: now + 60_000 };
    value.count++;
    attempts.set(key, value);
    if (value.count > 20) {
      response.status(429).json({ error: "Too many attempts. Try again in a minute." });
      return;
    }
    next();
  });

  app.post("/api/auth/register", async (request, response) => {
    const parsed = registration.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Enter a name, valid email, and password of 8–128 characters. Public registration creates job-seeker accounts only." });
      return;
    }
    const { fullName, email, password } = parsed.data;
    const account = await auth.register(fullName, email, password);
    if (!account) {
      response.status(409).json({ error: "An account with this email already exists." });
      return;
    }
    await auth.logout(token(request.headers.cookie));
    response.cookie("careerconnect_session", await auth.session(account.id), { ...cookieOptions, maxAge: 28_800_000 });
    response.status(201).json(publicUser(account));
  });
  app.post("/api/auth/login", async (request, response) => {
    const parsed = credentials.safeParse(request.body);
    const account = parsed.success ? await auth.login(parsed.data.email, parsed.data.password) : null;
    if (!account) {
      response.status(401).json({ error: "Invalid email or password." });
      return;
    }
    await auth.logout(token(request.headers.cookie));
    response.cookie("careerconnect_session", await auth.session(account.id), { ...cookieOptions, maxAge: 28_800_000 });
    response.json(publicUser(account));
  });
  app.post("/api/auth/logout", async (request, response) => {
    await auth.logout(token(request.headers.cookie));
    response.clearCookie("careerconnect_session", cookieOptions).status(204).send();
  });
  app.get("/api/auth/me", async (request, response) => {
    const account = await auth.user(token(request.headers.cookie));
    if (!account) {
      response.status(401).json({ error: "Please log in." });
      return;
    }
    response.json(publicUser(account));
  });

  app.use("/api", async (request, response, next) => {
    const account = await auth.user(token(request.headers.cookie));
    if (!account) {
      response.status(401).json({ error: "Please log in." });
      return;
    }
    response.locals.account = account;
    response.locals.stores = createUserStore(db, account.id, options.dataDirectory);
    next();
  });
  app.use("/api/jobs", createMatchSuggestionsRouter(jobs, options.matchSuggestions));

  const jobSeekerOnly: RequestHandler = (_request, response, next) => {
    if (response.locals.account.role !== "job_seeker") {
      response.status(403).json({ error: "Job seeker access is required." });
      return;
    }
    next();
  };

  app.get("/api/resumes/:id/versions/:versionId/content", async (request, response, next) => {
    const account = response.locals.account;
    if (account.role !== "recruiter") {
      next();
      return;
    }
    const resumeId = String(request.params.id);
    const versionId = String(request.params.versionId);
    const candidateId = await applicationTracking.candidateForResume(account.id, resumeId, versionId);
    if (!candidateId) {
      response.status(404).json({ error: "Resume version not found." });
      return;
    }
    const candidateStore = createUserStore(db, candidateId, options.dataDirectory);
    const stored = await candidateStore.resumeStore.getVersion(resumeId, versionId, true);
    if (!stored) {
      response.status(404).json({ error: "Resume version not found." });
      return;
    }
    response.type(stored.version.mimeType)
      .attachment(stored.version.originalName)
      .set("X-Content-Type-Options", "nosniff")
      .set("Cache-Control", "private, no-store")
      .send(stored.content);
  });
  // Sprint 4 (Haroune): recruiter accounts edit their own professional profile; job seekers cannot reach it.
  const recruiterOnly: RequestHandler = (_request, response, next) => {
    if (response.locals.account.role !== "recruiter") {
      response.status(403).json({ error: "Recruiter access is required." });
      return;
    }
    next();
  };
  app.use("/api/recruiter/profile", recruiterOnly, recruiterProfileRouter);
  app.use("/api/profile", jobSeekerOnly, profileRouter);
  app.use("/api/resumes", jobSeekerOnly, createResumeFeedbackRouter(options.resumeFeedback, options.now ? () => options.now!().getTime() : undefined));
  app.use("/api/resumes", jobSeekerOnly, resumesRouter);
  app.use("/api", createApplicationsRouter(db, jobs));
  app.use("/api", createNotificationsRouter(db, jobs));
  app.use("/api/recruiter", createRecruiterRouter(jobs, applicationTracking));

  const errorHandler: ErrorRequestHandler = (error, _request, response, next) => {
    // Express needs all four arguments to treat this as an error handler. If a reply has already
    // started, hand the error back to Express's default handler, which closes the connection (#114).
    if (response.headersSent) {
      next(error);
      return;
    }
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
    console.error(error);
    response.status(500).json({ error: "Something went wrong. Please try again." });
  };
  app.use(errorHandler);
  return app;
};
