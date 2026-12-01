import { Router, type Request, type Response } from "express";
import { z } from "zod";
import type { JobRepository } from "../repositories/jobs.js";
import {
  generateMatchSuggestions, matchDigest, MATCH_LIMITATIONS, MatchProviderError,
  type MatchJob, type MatchPayload, type MatchResult
} from "../ai/matchSuggestions.js";
import { prepareResumeText, ResumeTextError, type PreparedResumeText } from "../ai/resumeText.js";

// Issue #92 (Sprint 3), extended in Sprint 4 with the resume-based input.
//   GET  /api/jobs/:jobId/match-suggestions/preview?resumeId&versionId -> exactly what would be sent, plus its digest
//   POST /api/jobs/:jobId/match-suggestions  -> { resumeId, versionId, consent: true, digest }
// Nothing reaches the provider unless the digest matches the preview the user saw, and the uploaded file itself is never sent.

export type MatchGenerator = (input: MatchPayload) => Promise<MatchResult>;

// Same per-user limit as resume feedback. Counted only for requests that reach the provider.
export const MATCH_LIMIT = { requests: 5, windowMs: 60 * 60 * 1000 };

const resumeRef = z.object({ resumeId: z.uuid(), versionId: z.uuid() });
const previewSchema = resumeRef.strict();
const requestSchema = resumeRef.extend({
  consent: z.literal(true),
  digest: z.string().regex(/^[0-9a-f]{64}$/)
}).strict();

const messages: Record<MatchProviderError["kind"], string> = {
  unconfigured: "AI suggestions are not configured yet. You can still search and apply.",
  timeout: "The suggestion request timed out. Try again; search and applications are still available.",
  rate_limit: "AI suggestions are temporarily busy. Try again shortly.",
  credentials: "AI suggestions are temporarily unavailable. You can still search and apply.",
  unavailable: "Could not reach the suggestion service. Try again later.",
  invalid_output: "The suggestion service returned an unusable response. Try again."
};

const textMessages: Record<ResumeTextError["kind"], string> = {
  unsupported: "AI suggestions support PDF and DOCX resumes only.",
  unreadable: "We couldn't read the text in this resume. Try saving it again as a text-based PDF or DOCX.",
  too_short: "This resume has too little readable text for suggestions. Scanned or image-only resumes aren't supported."
};

const statusFor = (kind: MatchProviderError["kind"]) =>
  kind === "unconfigured" ? 503 : kind === "rate_limit" ? 429 : 502;

type Failure = { status: number; error: string };
type Built = { payload: MatchPayload; digest: string; removed: PreparedResumeText["removed"]; truncated: boolean };

export const createMatchSuggestionsRouter = (jobs: JobRepository, generate: MatchGenerator = generateMatchSuggestions, now: () => number = Date.now) => {
  const router = Router();
  const usage = new Map<string, number[]>();

  /** Role and active-job checks shared by preview and request; sends the error response and returns null on failure. */
  const activeJob = async (request: Request, response: Response): Promise<MatchJob | null> => {
    if (response.locals.account.role !== "job_seeker") {
      response.status(403).json({ error: "Job seeker access is required." });
      return null;
    }
    const jobId = String(request.params.jobId);
    const job = z.uuid().safeParse(jobId).success ? await jobs.findActive(jobId) : undefined;
    if (!job) {
      response.status(404).json({ error: "Active job posting not found." });
      return null;
    }
    return { title: job.title, category: job.category, description: job.description };
  };

  /** Build the exact payload from the owned resume version and saved skills, or return the failure to send. */
  const build = async (response: Response, job: MatchJob, resumeId: string, versionId: string): Promise<Built | Failure> => {
    const { resumeStore, profileStore } = response.locals.stores;
    const stored = await resumeStore.getVersion(resumeId, versionId);
    if (!stored) return { status: 404, error: "Resume version not found." };
    const profile = await profileStore.get();
    if (profile.skills.length === 0) {
      return { status: 400, error: "Add at least one skill to your profile before requesting suggestions." };
    }
    const account = response.locals.account as { fullName: string; email: string };
    let prepared: PreparedResumeText;
    try {
      prepared = await prepareResumeText(stored.content, stored.version.mimeType, {
        names: [account.fullName, profile.fullName],
        email: account.email
      });
    } catch (error) {
      if (error instanceof ResumeTextError) return { status: 422, error: textMessages[error.kind] };
      throw error;
    }
    const payload: MatchPayload = { job, profile: { skills: profile.skills }, resume: { text: prepared.text } };
    return { payload, digest: matchDigest(payload), removed: prepared.removed, truncated: prepared.truncated };
  };

  router.get("/:jobId/match-suggestions/preview", async (request, response) => {
    const job = await activeJob(request, response);
    if (!job) return;
    const parsed = previewSchema.safeParse(request.query);
    if (!parsed.success) {
      response.status(400).json({ error: "Choose a resume before previewing suggestions." });
      return;
    }
    const built = await build(response, job, parsed.data.resumeId, parsed.data.versionId);
    if ("error" in built) {
      response.status(built.status).json({ error: built.error });
      return;
    }
    response.set("Cache-Control", "private, no-store").json({
      payload: built.payload,
      digest: built.digest,
      removed: built.removed,
      truncated: built.truncated,
      provider: "Google Gemini"
    });
  });

  router.post("/:jobId/match-suggestions", async (request, response) => {
    const job = await activeJob(request, response);
    if (!job) return;
    const parsed = requestSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Review the text that will be sent and give your consent before requesting suggestions." });
      return;
    }
    const built = await build(response, job, parsed.data.resumeId, parsed.data.versionId);
    if ("error" in built) {
      response.status(built.status).json({ error: built.error });
      return;
    }
    if (built.digest !== parsed.data.digest) {
      response.status(409).json({ error: "The resume or your saved skills changed since your preview. Review the new preview and confirm again." });
      return;
    }

    const userId = String(response.locals.account.id);
    const recent = (usage.get(userId) ?? []).filter(time => time > now() - MATCH_LIMIT.windowMs);
    if (recent.length >= MATCH_LIMIT.requests) {
      usage.set(userId, recent);
      response.status(429).json({ error: "You've reached the limit of 5 suggestion requests per hour. Try again later." });
      return;
    }
    usage.set(userId, [...recent, now()]);

    try {
      const result = await generate(built.payload);
      response.set("Cache-Control", "no-store").json({
        ...result,
        limitations: MATCH_LIMITATIONS,
        notice: "AI suggestions used only the text shown in the preview: your saved skills, this job's title, category and description, and the redacted text of the resume version you chose. The uploaded file itself was not sent."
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
