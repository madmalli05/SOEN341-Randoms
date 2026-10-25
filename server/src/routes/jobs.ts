import { Router } from "express";
import { z } from "zod";
import type { JobRepository } from "../repositories/jobs.js";

const querySchema = z.object({
  keyword: z.string().trim().max(120).optional(),
  location: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20)
}).strict();
const uuid = z.uuid();

export const createJobsRouter = (jobs: JobRepository) => {
  const router = Router();
  router.get("/", async (request, response) => {
    const parsed = querySchema.safeParse(request.query);
    if (!parsed.success) { response.status(400).json({ error: "Use valid keyword, location, category, page, and limit values." }); return; }
    response.json(await jobs.listActive(parsed.data));
  });
  router.get("/:id", async (request, response) => {
    if (!uuid.safeParse(request.params.id).success) { response.status(404).json({ error: "Active job posting not found." }); return; }
    const job = await jobs.findActive(String(request.params.id));
    if (!job) { response.status(404).json({ error: "Active job posting not found." }); return; }
    response.json(job);
  });
  return router;
};
