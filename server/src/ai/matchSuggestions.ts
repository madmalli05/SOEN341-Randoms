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
  "Pair a skill with a requirement only if the requirement names that skill or an obvious synonym; otherwise leave the requirement as a gap.",
  "Do not infer experience, facts, scores, rankings, prose or identifiers."
];

const normalise = (value: string) => value.replace(/\s+/g, " ").trim().toLowerCase();

// Whole-word tokens, lower case, with punctuation removed (keeps +, # and inner dots, as in "C++", "C#" and "Node.js").
const tokens = (value: string) => value.toLowerCase().split(/[^\p{L}\p{N}+#.]+/u).map(token => token.replace(/^\.+|\.+$/g, "")).filter(Boolean);
const containsPhrase = (outer: string[], inner: string[]) =>
  inner.length > 0 && outer.some((_, start) => inner.every((token, offset) => outer[start + offset] === token));

/** SHA-256 of the exact payload the provider would receive. */
export const matchDigest = (payload: MatchPayload) => createHash("sha256").update(JSON.stringify(payload)).digest("hex");

export async function generateMatchSuggestions(input: MatchInput, fetcher: typeof fetch = fetch): Promise<MatchResult> {
  const prompt = [...PROMPT_RULES, JSON.stringify(input)].join("\n");
  const parsed = outputSchema.safeParse(await callGeminiJson(prompt, fetcher));
  if (!parsed.success) throw new AiProviderError("invalid_output");

  // Reject anything the model invented: skills must be saved profile skills, requirements must be quoted from the job,
  // and evidence must be quoted from the resume text.
  const skills = new Set(input.profile.skills);
  // Requirements are compared like evidence: ignoring case and spacing, so "Automated tests" matches "automated tests".
  const inJob = (phrase: string) => phrase.trim().length > 0 && normalise(input.job.description).includes(normalise(phrase));
  const inResume = (phrase: string) => phrase.length > 0 && normalise(input.resume.text).includes(normalise(phrase));
  const invented = parsed.data.matches.some(item => !skills.has(item.skill) || !inJob(item.requirement) || !inResume(item.evidence))
    || parsed.data.gaps.some(item => !inJob(item.requirement));
  if (invented) throw new AiProviderError("invalid_output");

  // A gap must not be covered by a saved skill. Drop any gap whose requirement contains a saved skill, or sits inside one,
  // compared by whole words and ignoring case. The rest of the reply is kept. Limit: this is a wording check, not a judgement
  // of meaning, so a synonym such as "JS" for "JavaScript" is not recognised.
  const coveredBySkill = (requirement: string) =>
    [...skills].some(skill => containsPhrase(tokens(requirement), tokens(skill)) || containsPhrase(tokens(skill), tokens(requirement)));
  return { ...parsed.data, gaps: parsed.data.gaps.filter(item => !coveredBySkill(item.requirement)) };
}
