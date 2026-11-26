import { z } from "zod";
import { AiProviderError, callGeminiJson } from "./gemini.js";

// Issue #92: server-side Gemini adapter for optional job-matching suggestions.
// The API key never leaves the server, and every result is validated against the exact input before use.
export type MatchInput = {
  job: { title: string; category: string; description: string };
  profile: { skills: string[] };
};

const outputSchema = z.object({
  matches: z.array(z.object({ skill: z.string(), requirement: z.string() }).strict()).max(8),
  gaps: z.array(z.object({ requirement: z.string() }).strict()).max(8)
}).strict();

export type MatchResult = z.infer<typeof outputSchema>;

// Kept under its #92 name; the class now lives in gemini.ts and is shared with resume feedback.
export { AiProviderError as MatchProviderError };

const PROMPT_RULES = [
  "Use only supplied profile skills and job posting.",
  "Return JSON only: {matches:[{skill:string,requirement:string}],gaps:[{requirement:string}]}",
  "Copy skills exactly from profile.skills and requirements as contiguous phrases from job.description.",
  "A match pairs a listed profile skill with a related explicit requirement. A gap is an explicit requirement with no listed matching skill.",
  "Do not infer experience, facts, scores, rankings, prose or identifiers."
];

export async function generateMatchSuggestions(input: MatchInput, fetcher: typeof fetch = fetch): Promise<MatchResult> {
  const prompt = [...PROMPT_RULES, JSON.stringify({ profile: input.profile, job: input.job })].join("\n");
  const parsed = outputSchema.safeParse(await callGeminiJson(prompt, fetcher));
  if (!parsed.success) throw new AiProviderError("invalid_output");

  // Reject anything the model invented: skills must be saved profile skills and requirements must be quoted from the job.
  const skills = new Set(input.profile.skills);
  const quoted = (phrase: string) => phrase.length > 0 && input.job.description.includes(phrase);
  const invented = parsed.data.matches.some(item => !skills.has(item.skill) || !quoted(item.requirement))
    || parsed.data.gaps.some(item => !quoted(item.requirement));
  if (invented) throw new AiProviderError("invalid_output");
  return parsed.data;
}
