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
const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

export const resumesRouter = Router();

resumesRouter.get("/", async (_request, response) => {
  response.json(await response.locals.stores.resumeStore.list());
});

resumesRouter.post("/", upload.single("resume"), async (request, response) => {
  if (!request.file) {
    response.status(400).json({ error: "Choose a PDF or DOCX resume." });
    return;
  }
  response.status(201).json(await response.locals.stores.resumeStore.add(request.file));
});

resumesRouter.post("/:id/versions", upload.single("resume"), async (request, response) => {
  if (!request.file) {
    response.status(400).json({ error: "Choose a PDF or DOCX resume." });
    return;
  }
  const id = String(request.params.id);
  if (!isUuid(id)) { response.status(404).json({ error: "Resume not found." }); return; }
  const updated = await response.locals.stores.resumeStore.replace(id, request.file);
  if (!updated) {
    response.status(404).json({ error: "Resume not found." });
    return;
  }
  response.json(updated);
});

resumesRouter.get("/:id/versions/:versionId/content", async (request, response) => {
  const id = String(request.params.id); const versionId = String(request.params.versionId);
  if (!isUuid(id) || !isUuid(versionId)) { response.status(404).json({ error: "Resume version not found." }); return; }
  const version = await response.locals.stores.resumeStore.getVersion(id, versionId);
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

resumesRouter.delete("/:id", async (request, response) => {
  const id = String(request.params.id);
  if (!isUuid(id) || !await response.locals.stores.resumeStore.remove(id)) {
    response.status(404).json({ error: "Resume not found." });
    return;
  }
  response.status(204).send();
});

