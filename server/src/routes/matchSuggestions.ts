import { Router } from "express";
import { z } from "zod";
import type { JobRepository } from "../repositories/jobs.js";
import { generateMatchSuggestions, MatchProviderError, type MatchInput, type MatchResult } from "../ai/matchSuggestions.js";

export type MatchGenerator = (input: MatchInput) => Promise<MatchResult>;

const requestSchema = z.object({ resumeId: z.uuid(), consent: z.literal(true) }).strict();

const messages: Record<MatchProviderError["kind"], string> = {
  unconfigured: "AI suggestions are not configured yet. You can still search and apply.",
  timeout: "The suggestion request timed out. Try again; search and applications are still available.",
  rate_limit: "AI suggestions are temporarily busy. Try again shortly.",
  credentials: "AI suggestions are temporarily unavailable. You can still search and apply.",
  unavailable: "Could not reach the suggestion service. Try again later.",
  invalid_output: "The suggestion service returned an unusable response. Try again."
};

const statusFor = (kind: MatchProviderError["kind"]) =>
  kind === "unconfigured" ? 503 : kind === "rate_limit" ? 429 : 502;

/**
 * POST /api/jobs/:jobId/match-suggestions (issue #92).
 * Every check (role, consent, active job, owned resume, saved skills) runs before the provider is called,
 * so a rejected request never sends any data to the AI service.
 */
export const createMatchSuggestionsRouter = (jobs: JobRepository, generate: MatchGenerator = generateMatchSuggestions) => {
  const router = Router();
  router.post("/:jobId/match-suggestions", async (request, response) => {
    if (response.locals.account.role !== "job_seeker") {
      response.status(403).json({ error: "Job seeker access is required." });
      return;
    }
    const parsed = requestSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Choose a resume and opt in before requesting suggestions." });
      return;
    }
    const jobId = String(request.params.jobId);
    const job = z.uuid().safeParse(jobId).success ? await jobs.findActive(jobId) : undefined;
    if (!job) {
      response.status(404).json({ error: "Active job posting not found." });
      return;
    }
    const { resumeStore, profileStore } = response.locals.stores;
    const ownsResume = (await resumeStore.list()).some(item => item.id === parsed.data.resumeId);
    if (!ownsResume) {
      response.status(404).json({ error: "Resume not found." });
      return;
    }
    const { skills } = await profileStore.get();
    if (skills.length === 0) {
      response.status(400).json({ error: "Add at least one skill to your profile before requesting suggestions." });
      return;
    }
    try {
      const result = await generate({
        job: { title: job.title, category: job.category, description: job.description },
        profile: { skills }
      });
      response.set("Cache-Control", "no-store").json({
        ...result,
        notice: "AI suggestions use only your saved profile skills and this job's title, category and description. Your uploaded resume file is not sent."
      });
    } catch (error) {
      if (error instanceof MatchProviderError) {
        response.status(statusFor(error.kind)).json({ error: messages[error.kind] });
        return;
      }
      throw error;
    }
  });
  return router;
};
