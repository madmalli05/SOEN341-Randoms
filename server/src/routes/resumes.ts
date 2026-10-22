import { Router } from "express";
import multer from "multer";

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

export const resumesRouter = Router();

resumesRouter.get("/", (_request, response) => {
  response.json(response.locals.stores.resumeStore.list());
});

resumesRouter.post("/", upload.single("resume"), (request, response) => {
  if (!request.file) {
    response.status(400).json({ error: "Choose a PDF or DOCX resume." });
    return;
  }
  response.status(201).json(response.locals.stores.resumeStore.add(request.file));
});

resumesRouter.post("/:id/versions", upload.single("resume"), (request, response) => {
  if (!request.file) {
    response.status(400).json({ error: "Choose a PDF or DOCX resume." });
    return;
  }
  const updated = response.locals.stores.resumeStore.replace(String(request.params.id), request.file);
  if (!updated) {
    response.status(404).json({ error: "Resume not found." });
    return;
  }
  response.json(updated);
});

resumesRouter.get("/:id/versions/:versionId/content", (request, response) => {
  const version = response.locals.stores.resumeStore.getVersion(request.params.id, request.params.versionId);
  if (!version) {
    response.status(404).json({ error: "Resume version not found." });
    return;
  }
  response.type(version.version.mimeType);
  response.attachment(version.version.originalName);
  if (request.query.view === "1" && version.version.mimeType === "application/pdf") {
    response.setHeader("Content-Disposition", String(response.getHeader("Content-Disposition")).replace(/^attachment/, "inline"));
  }
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Cache-Control", "private, no-store");
  response.send(version.content);
});

resumesRouter.delete("/:id", (request, response) => {
  if (!response.locals.stores.resumeStore.remove(request.params.id)) {
    response.status(404).json({ error: "Resume not found." });
    return;
  }
  response.status(204).send();
});
