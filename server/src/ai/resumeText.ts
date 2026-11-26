import { createHash } from "node:crypto";

// US-13: turn a stored resume into plain text and strip contact details before anything is sent to an AI provider.
// Everything here runs on our server; only the redacted text returned by prepareResumeText can leave it.

export const PDF_TYPE = "application/pdf";
export const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const MAX_RESUME_TEXT = 12_000;
/** Fewer visible characters than this (after redaction) usually means a scanned, image-only resume. */
export const MIN_RESUME_CHARACTERS = 100;

export class ResumeTextError extends Error {
  constructor(readonly kind: "unsupported" | "unreadable" | "too_short") {
    super(kind);
  }
}

export type Redactions = { emails: number; phones: number; links: number; postalCodes: number; addresses: number; names: number };
export type PreparedResumeText = { text: string; removed: Redactions; truncated: boolean; digest: string };
export type Identity = { names?: string[]; email?: string };

/** Extract plain text from a PDF or DOCX buffer. Throws ResumeTextError("unreadable") for damaged or image-only files. */
export async function extractResumeText(bytes: Buffer, mimeType: string): Promise<string> {
  try {
    if (mimeType === PDF_TYPE) {
      const { extractText, getDocumentProxy } = await import("unpdf");
      const pdf = await getDocumentProxy(new Uint8Array(bytes));
      const { text } = await extractText(pdf, { mergePages: true });
      return text;
    }
    if (mimeType === DOCX_TYPE) {
      const mammoth = await import("mammoth");
      const { value } = await (mammoth.default ?? mammoth).extractRawText({ buffer: bytes });
      return value;
    }
  } catch {
    throw new ResumeTextError("unreadable");
  }
  throw new ResumeTextError("unsupported");
}

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const PATTERNS: Array<[keyof Redactions, RegExp, string]> = [
  ["emails", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[email removed]"],
  ["links", /\b(?:https?:\/\/|www\.)\S+|\b(?:linkedin\.com|github\.com|gitlab\.com|behance\.net|dribbble\.com)\/\S*/gi, "[link removed]"],
  // Canadian (H3G 1M8) and US ZIP+4 postal codes, before phones so 12345-6789 is not read as a phone number.
  ["postalCodes", /\b[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d\b|\b\d{5}-\d{4}\b/gi, "[postal code removed]"],
  // North American and international phone numbers: 7+ digits with optional country code, spaces, dots, dashes or brackets.
  ["phones", /(?<![\w-])(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s.-]?\d{3}[\s.-]?\d{3,4}(?![\w-])/g, "[phone removed]"],
  // Street addresses in English order ("742 Evergreen Terrace Road") and French order ("2100, rue Sainte-Catherine").
  ["addresses", new RegExp([
    String.raw`\b\d{1,6}[A-Za-z]?,?[ \t]+(?:[A-Z][\w'.-]*[ \t]+){1,4}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Drive|Dr|Lane|Ln|Way|Court|Ct|Place|Pl|Crescent|Cres)\b\.?`,
    String.raw`\b\d{1,6}[A-Za-z]?,?[ \t]+(?:[Rr]ue|[Bb]oul\.?|[Bb]oulevard|[Aa]v\.?|[Aa]venue|[Cc]h\.?|[Cc]hemin|[Pp]lace|[Mm]ontée)[ \t]+(?:(?:[Dd]e|[Dd]u|[Dd]es|[Ll]a|[Ll]e|[Ll]')[ \t]*)?[\p{Lu}][\p{L}'.-]*(?:[ \t]+[\p{Lu}][\p{L}'.-]*){0,3}`
  ].map(part => `(?:${part})(?:,?[ \\t]*(?:[Aa]pt|[Aa]partment|[Ss]uite|[Uu]nit|[Aa]pp|[Bb]ureau|#)\\.?[ \\t]*\\w+)?`).join("|"), "gu"), "[address removed]"]
];

/** Remove the user's name and common contact details, normalise whitespace and cap the length. */
export function redactResumeText(raw: string, identity: Identity = {}): Omit<PreparedResumeText, "digest"> {
  const removed: Redactions = { emails: 0, phones: 0, links: 0, postalCodes: 0, addresses: 0, names: 0 };
  let text = raw.replace(/\r\n?/g, "\n").replace(/[\t\f\v \u00a0]+/g, " ");

  if (identity.email) {
    text = text.replace(new RegExp(escape(identity.email), "gi"), () => { removed.emails++; return "[email removed]"; });
  }
  for (const [kind, pattern, replacement] of PATTERNS) {
    text = text.replace(pattern, () => { removed[kind]++; return replacement; });
  }
  // The user's names (account and profile), in full and as individual parts of 3+ letters (e.g. "Jane", "Doe").
  // Longest first, so "Jane Doe" is replaced as one item before "Jane" or "Doe" on their own.
  const names = (identity.names ?? []).map(name => name.trim()).filter(Boolean);
  const parts = [...new Set([...names, ...names.flatMap(name => name.split(/\s+/).filter(part => part.length >= 3))])]
    .sort((a, b) => b.length - a.length).map(escape);
  if (parts.length) {
    text = text.replace(new RegExp(`(?<![\\p{L}])(?:${parts.join("|")})(?![\\p{L}])`, "giu"), () => { removed.names++; return "[name removed]"; });
  }

  text = text.split("\n").map(line => line.replace(/ {2,}/g, " ").trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  const truncated = text.length > MAX_RESUME_TEXT;
  return { text: truncated ? text.slice(0, MAX_RESUME_TEXT) : text, removed, truncated };
}

/** Extract, redact and fingerprint a resume. The digest lets the user consent to exactly the text that will be sent. */
export async function prepareResumeText(bytes: Buffer, mimeType: string, identity: Identity): Promise<PreparedResumeText> {
  const prepared = redactResumeText(await extractResumeText(bytes, mimeType), identity);
  if (prepared.text.replace(/\[[a-z ]+ removed\]/g, "").replace(/\s+/g, "").length < MIN_RESUME_CHARACTERS) {
    throw new ResumeTextError("too_short");
  }
  return { ...prepared, digest: createHash("sha256").update(prepared.text).digest("hex") };
}
