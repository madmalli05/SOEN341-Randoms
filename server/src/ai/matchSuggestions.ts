import { createHash } from "node:crypto";
import { z } from "zod";
import { AiProviderError, callGeminiJson } from "./gemini.js";

// Issue #92 (Sprint 3), extended in Sprint 4: job matching also reads the selected resume version.
// The payload type defines exactly what can reach the provider; the preview shows it, and its digest gates the request.
export type MatchJob = { title: string; category: string; description: string };
export type MatchPayload = { job: MatchJob; profile: { skills: string[] }; resume: { text: string } };
export type MatchInput = MatchPayload;

const outputSchema = z.object({
  matches: z.array(z.object({ skill: z.string(), requirement: z.string(), evidence: z.string() }).strict()).max(8),
  gaps: z.array(z.object({ requirement: z.string() }).strict()).max(8)
}).strict();

export type MatchResult = z.infer<typeof outputSchema>;

// Fixed text returned with every result. The model does not write these.
export const MATCH_LIMITATIONS = [
  "Suggestions use only the text you previewed. A skill that is not written in your resume or profile is not counted.",
  "This is not a fit score, a ranking or a hiring decision. Check each suggestion against the job posting.",
  "The model can misread context, so treat a gap as a prompt to review, not a verdict."
];

// Kept under its #92 name; the class now lives in gemini.ts and is shared with resume feedback.
export { AiProviderError as MatchProviderError };

const PROMPT_RULES = [
  "Use only the supplied profile skills, resume text and job posting.",
  "Return JSON only: {matches:[{skill:string,requirement:string,evidence:string}],gaps:[{requirement:string}]}",
  "Copy skill exactly from profile.skills. Copy requirement exactly as a phrase from job.description. Copy evidence exactly as a phrase from resume.text.",
  "A match pairs a listed profile skill with a job requirement that the resume text supports. A gap is an explicit requirement with no listed skill and no resume evidence.",
  "Do not infer experience, facts, scores, rankings, prose or identifiers."
];

const normalise = (value: string) => value.replace(/\s+/g, " ").trim().toLowerCase();

/** SHA-256 of the exact payload the provider would receive. */
export const matchDigest = (payload: MatchPayload) => createHash("sha256").update(JSON.stringify(payload)).digest("hex");

export async function generateMatchSuggestions(input: MatchInput, fetcher: typeof fetch = fetch): Promise<MatchResult> {
  const prompt = [...PROMPT_RULES, JSON.stringify(input)].join("\n");
  const parsed = outputSchema.safeParse(await callGeminiJson(prompt, fetcher));
  if (!parsed.success) throw new AiProviderError("invalid_output");

  // Reject anything the model invented: skills must be saved profile skills, requirements must be quoted from the job,
  // and evidence must be quoted from the resume text.
  const skills = new Set(input.profile.skills);
  const inJob = (phrase: string) => phrase.length > 0 && input.job.description.includes(phrase);
  const inResume = (phrase: string) => phrase.length > 0 && normalise(input.resume.text).includes(normalise(phrase));
  const invented = parsed.data.matches.some(item => !skills.has(item.skill) || !inJob(item.requirement) || !inResume(item.evidence))
    || parsed.data.gaps.some(item => !inJob(item.requirement));
  if (invented) throw new AiProviderError("invalid_output");
  return parsed.data;
}
