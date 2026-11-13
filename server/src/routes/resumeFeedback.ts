import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { AiProviderError, geminiModel } from "../ai/gemini.js";
import { generateResumeFeedback, type FeedbackInput, type FeedbackResult } from "../ai/resumeFeedback.js";
import { prepareResumeText, ResumeTextError, type PreparedResumeText } from "../ai/resumeText.js";

// US-13 (#13): AI-assisted resume feedback.
//   GET  /api/resumes/:id/versions/:versionId/ai-preview   -> the redacted text that would be sent, plus its digest
//   POST /api/resumes/:id/versions/:versionId/ai-feedback  -> { consent: true, digest, targetRole? }
// Mounted behind the job-seeker guard. Nothing reaches the AI provider unless the user consented to the exact
// preview (same digest), and the uploaded file itself is never sent or changed.

export type FeedbackGenerator = (input: FeedbackInput) => Promise<FeedbackResult>;

export const FEEDBACK_LIMIT = { requests: 5, windowMs: 60 * 60 * 1000 };

const uuid = z.uuid();
const requestSchema = z.object({
  consent: z.literal(true),
  digest: z.string().regex(/^[0-9a-f]{64}$/),
  targetRole: z.string().trim().max(80).optional()
}).strict();

const textMessages: Record<ResumeTextError["kind"], string> = {
  unsupported: "AI feedback supports PDF and DOCX resumes only.",
  unreadable: "We couldn't read the text in this resume. Try saving it again as a text-based PDF or DOCX.",
  too_short: "This resume has too little readable text for feedback. Scanned or image-only resumes aren't supported."
};

const providerMessages: Record<AiProviderError["kind"], string> = {
  unconfigured: "AI resume feedback is not configured yet. Your resume is unchanged.",
  timeout: "The feedback request timed out. Try again; your resume is unchanged.",
  rate_limit: "AI resume feedback is busy right now. Try again shortly.",
  credentials: "AI resume feedback is temporarily unavailable. Your resume is unchanged.",
  unavailable: "Could not reach the feedback service. Try again later; your resume is unchanged.",
  invalid_output: "The feedback service returned an unusable response. Try again."
};

const providerStatus = (kind: AiProviderError["kind"]) =>
  kind === "unconfigured" ? 503 : kind === "rate_limit" ? 429 : 502;

export const createResumeFeedbackRouter = (generate: FeedbackGenerator = generateResumeFeedback, now: () => number = Date.now) => {
  const router = Router();
  const usage = new Map<string, number[]>();

  /** Load the owned resume version and prepare its redacted text, or send the error response and return null. */
  const prepare = async (request: Request, response: Response): Promise<PreparedResumeText | null> => {
    const id = String(request.params.id); const versionId = String(request.params.versionId);
    const stored = uuid.safeParse(id).success && uuid.safeParse(versionId).success
      ? await response.locals.stores.resumeStore.getVersion(id, versionId)
      : null;
    if (!stored) {
      response.status(404).json({ error: "Resume version not found." });
      return null;
    }
    const account = response.locals.account as { fullName: string; email: string };
    const profileName = await response.locals.stores.profileStore.get().then((profile: { fullName: string }) => profile.fullName).catch(() => "");
    try {
      return await prepareResumeText(stored.content, stored.version.mimeType, { names: [account.fullName, profileName], email: account.email });
    } catch (error) {
      if (error instanceof ResumeTextError) {
        response.status(422).json({ error: textMessages[error.kind] });
        return null;
      }
      throw error;
    }
  };

  router.get("/:id/versions/:versionId/ai-preview", async (request, response) => {
    const prepared = await prepare(request, response);
    if (!prepared) return;
    response.set("Cache-Control", "private, no-store").json({ ...prepared, provider: "Google Gemini" });
  });

  router.post("/:id/versions/:versionId/ai-feedback", async (request, response) => {
    const parsed = requestSchema.safeParse(request.body);
    if (!parsed.success) {
      response.status(400).json({ error: "Review the text that will be sent and give your consent before requesting feedback." });
      return;
    }
    const prepared = await prepare(request, response);
    if (!prepared) return;
    if (prepared.digest !== parsed.data.digest) {
      response.status(409).json({ error: "This resume's text changed since your preview. Review the new preview and confirm again." });
      return;
    }

    // Per-user limit, counted only for requests that would reach the provider.
    const userId = String(response.locals.account.id);
    const recent = (usage.get(userId) ?? []).filter(time => time > now() - FEEDBACK_LIMIT.windowMs);
    if (recent.length >= FEEDBACK_LIMIT.requests) {
      usage.set(userId, recent);
      response.status(429).json({ error: "You've reached the limit of 5 feedback requests per hour. Try again later." });
      return;
    }
    usage.set(userId, [...recent, now()]);

    try {
      const result = await generate({ resumeText: prepared.text, targetRole: parsed.data.targetRole || undefined });
      response.set("Cache-Control", "private, no-store").json({
        ...result,
        aiGenerated: true,
        model: geminiModel(),
        generatedAt: new Date(now()).toISOString(),
        notice: "AI-generated feedback. It can be wrong or incomplete; review it before changing your resume. Only the redacted text you previewed was sent."
      });
    } catch (error) {
      if (error instanceof AiProviderError) {
        response.status(providerStatus(error.kind)).json({ error: providerMessages[error.kind] });
        return;
      }
      throw error;
    }
  });

  return router;
};
