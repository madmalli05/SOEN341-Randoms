import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import multer from "multer";
import { z } from "zod";
import { createUserStore } from "./store.js";
import { AuthStore, publicUser } from "./auth.js";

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

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  headline: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(100),
  skills: z.array(z.string().trim().min(1).max(40)).max(20)
});

export const createApp = (auth = new AuthStore()) => {
  const stores = new Map<string, ReturnType<typeof createUserStore>>();
  const attempts = new Map<string, { count: number; until: number }>();
  const app = express();
  app.use(cors({ origin: "http://localhost:5173", credentials: true }));
  // Reject cross-origin writes; the Vite proxy keeps browser requests same-origin.
  app.use((req, res, next) => {
    if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.headers.origin && req.headers.origin !== "http://localhost:5173") {
      res.status(403).json({ error: "Origin not allowed." }); return;
    }
    next();
  });
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok", service: "careerconnect-profile-resume" });
  });

  const credentials = z.object({ email: z.string().trim().toLowerCase().email().max(254), password: z.string().min(8).max(128) });
  const registration = credentials.extend({ fullName: z.string().trim().min(2).max(80) });
  const token = (cookie?: string) => cookie?.split(";").map(s => s.trim()).find(s => s.startsWith("careerconnect_session="))?.slice("careerconnect_session=".length) ?? "";
  const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/" };
  app.use("/api/auth", (req, res, next) => {
    if (req.method !== "POST" || req.path === "/logout") { next(); return; }
    const now = Date.now();
    for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
    const key = req.ip ?? "local";
    const value = attempts.get(key) ?? { count: 0, until: now + 60000 };
    value.count++; attempts.set(key, value);
    if (value.count > 20) { res.status(429).json({ error: "Too many attempts. Try again in a minute." }); return; }
    next();
  });
  app.post("/api/auth/register", async (req, res) => {
    const parsed = registration.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: "Enter a name, valid email, and password of 8–128 characters." }); return; }
    const { fullName, email, password } = parsed.data;
    const account = await auth.register(fullName, email, password);
    if (!account) { res.status(409).json({ error: "An account with this email already exists." }); return; }
    auth.logout(token(req.headers.cookie));
    res.cookie("careerconnect_session", auth.session(account.id), { ...cookieOptions, maxAge: 28800000 });
    res.status(201).json(publicUser(account));
  });
  app.post("/api/auth/login", async (req, res) => {
    const parsed = credentials.safeParse(req.body);
    const account = parsed.success ? await auth.login(parsed.data.email, parsed.data.password) : null;
    if (!account) { res.status(401).json({ error: "Invalid email or password." }); return; }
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
    if (!account) { res.status(401).json({ error: "Please log in." }); return; }
    res.json(publicUser(account));
  });
  app.use("/api", (req, res, next) => {
    const account = auth.user(token(req.headers.cookie));
    if (!account) { res.status(401).json({ error: "Please log in." }); return; }
    if (!stores.has(account.id)) stores.set(account.id, createUserStore(account.fullName));
    res.locals.stores = stores.get(account.id);
    next();
  });

  app.get("/api/profile", (_request, response) => {
    response.json(response.locals.stores.profileStore.get());
  });

  app.put("/api/profile", (request, response) => {
    const parsed = profileSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({
        error: "Please correct the profile fields.",
        details: parsed.error.issues.map((issue) => issue.message)
      });
      return;
    }
    response.json(response.locals.stores.profileStore.update(parsed.data));
  });

  app.get("/api/resumes", (_request, response) => {
    response.json(response.locals.stores.resumeStore.list());
  });

  app.post("/api/resumes", upload.single("resume"), (request, response) => {
    if (!request.file) {
      response.status(400).json({ error: "Choose a PDF or DOCX resume." });
      return;
    }
    response.status(201).json(response.locals.stores.resumeStore.add(request.file));
  });

  app.delete("/api/resumes/:id", (request, response) => {
    if (!response.locals.stores.resumeStore.remove(request.params.id)) {
      response.status(404).json({ error: "Resume not found." });
      return;
    }
    response.status(204).send();
  });

  const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      response.status(413).json({ error: "Resume must be 5 MB or smaller." });
      return;
    }
    if (error instanceof Error && error.message === "Only PDF and DOCX resumes are accepted.") {
      response.status(400).json({ error: error.message }); return;
    }
    if (error instanceof SyntaxError) { response.status(400).json({ error: "Invalid JSON." }); return; }
    response.status(500).json({ error: "Something went wrong. Please try again." });
  };
  app.use(errorHandler);

  return app;
};

