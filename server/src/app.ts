import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import multer from "multer";
import { z } from "zod";
import { profileStore, resumeStore } from "./store.js";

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

export const createApp = () => {
  const app = express();
  app.use(cors({ origin: "http://localhost:5173" }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok", service: "careerconnect-profile-resume" });
  });

  app.get("/api/profile", (_request, response) => {
    response.json(profileStore.get());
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
    response.json(profileStore.update(parsed.data));
  });

  app.get("/api/resumes", (_request, response) => {
    response.json(resumeStore.list());
  });

  app.post("/api/resumes", upload.single("resume"), (request, response) => {
    if (!request.file) {
      response.status(400).json({ error: "Choose a PDF or DOCX resume." });
      return;
    }
    response.status(201).json(resumeStore.add(request.file));
  });

  app.delete("/api/resumes/:id", (request, response) => {
    if (!resumeStore.remove(request.params.id)) {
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
    response.status(400).json({ error: error instanceof Error ? error.message : "Upload failed." });
  };
  app.use(errorHandler);

  return app;
};
