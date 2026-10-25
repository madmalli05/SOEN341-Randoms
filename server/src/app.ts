import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import multer from "multer";
import { z } from "zod";
import { AuthStore, publicUser } from "./auth.js";
import { database, type Database } from "./database.js";
import { JobRepository } from "./repositories/jobs.js";
import { profileRouter } from "./routes/profile.js";
import { createJobsRouter } from "./routes/jobs.js";
import { createApplicationsRouter } from "./routes/applications.js";
import { resumesRouter } from "./routes/resumes.js";
import { createUserStore } from "./store.js";

export type AppOptions = { db?: Database; dataDirectory?: string };

export const createApp = (options: AppOptions = {}) => {
  const db = options.db ?? database();
  const auth = new AuthStore(db);
  const jobs = new JobRepository(db);
  const attempts = new Map<string, { count: number; until: number }>();
  const app = express();
  app.use(cors({ origin: "http://localhost:5173", credentials: true }));
  app.use((request, response, next) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method) && request.headers.origin && request.headers.origin !== "http://localhost:5173") {
      response.status(403).json({ error: "Origin not allowed." }); return;
    }
    next();
  });
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", async (_request, response) => {
    await db.query("SELECT 1");
    response.json({ status: "ok", service: "careerconnect" });
  });
  app.use("/api/jobs", createJobsRouter(jobs));

  const credentials = z.object({ email: z.string().trim().toLowerCase().email().max(254), password: z.string().min(8).max(128) });
  const registration = credentials.extend({ fullName: z.string().trim().min(2).max(80) }).strict();
  const token = (cookie?: string) => cookie?.split(";").map(value => value.trim()).find(value => value.startsWith("careerconnect_session="))?.slice("careerconnect_session=".length) ?? "";
  const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" };

  app.use("/api/auth", (request, response, next) => {
    if (request.method !== "POST" || request.path === "/logout") { next(); return; }
    const now = Date.now();
    for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
    const key = request.ip ?? "local";
    const value = attempts.get(key) ?? { count: 0, until: now + 60_000 };
    value.count++; attempts.set(key, value);
    if (value.count > 20) { response.status(429).json({ error: "Too many attempts. Try again in a minute." }); return; }
    next();
  });
  app.post("/api/auth/register", async (request, response) => {
    const parsed = registration.safeParse(request.body);
    if (!parsed.success) { response.status(400).json({ error: "Enter a name, valid email, and password of 8–128 characters." }); return; }
    const account = await auth.register(parsed.data.fullName, parsed.data.email, parsed.data.password);
    if (!account) { response.status(409).json({ error: "An account with this email already exists." }); return; }
    await auth.logout(token(request.headers.cookie));
    response.cookie("careerconnect_session", await auth.session(account.id), { ...cookieOptions, maxAge: 28_800_000 });
    response.status(201).json(publicUser(account));
  });
  app.post("/api/auth/login", async (request, response) => {
    const parsed = credentials.safeParse(request.body);
    const account = parsed.success ? await auth.login(parsed.data.email, parsed.data.password) : null;
    if (!account) { response.status(401).json({ error: "Invalid email or password." }); return; }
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
    if (!account) { response.status(401).json({ error: "Please log in." }); return; }
    response.json(publicUser(account));
  });

  app.use("/api", async (request, response, next) => {
    const account = await auth.user(token(request.headers.cookie));
    if (!account) { response.status(401).json({ error: "Please log in." }); return; }
    response.locals.account = account;
    response.locals.stores = createUserStore(db, account.id, options.dataDirectory);
    next();
  });
  app.use("/api/profile", profileRouter);
  app.use("/api/resumes", resumesRouter);
  app.use("/api", createApplicationsRouter(db, jobs));

  const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") { response.status(413).json({ error: "Resume must be 5 MB or smaller." }); return; }
    if (error instanceof Error && error.message === "Only PDF and DOCX resumes are accepted.") { response.status(400).json({ error: error.message }); return; }
    if (error instanceof SyntaxError) { response.status(400).json({ error: "Invalid JSON." }); return; }
    console.error(error);
    response.status(500).json({ error: "Something went wrong. Please try again." });
  };
  app.use(errorHandler);
  return app;
};
