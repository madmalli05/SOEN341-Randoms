// Shared server-side Gemini call used by job matching (#92) and resume feedback (US-13).
// The API key never leaves the server. Callers validate the parsed JSON against their own schema.

export class AiProviderError extends Error {
  constructor(readonly kind: "unconfigured" | "timeout" | "rate_limit" | "credentials" | "unavailable" | "invalid_output") {
    super(kind);
  }
}

// Google retires pinned models for new keys (gemini-2.5-flash returned 404 for a new key on 2026-11-13), so the default
// is a maintained alias. On 2026-11-13 the free-tier "flash" models were overloaded (503 or no reply in 30 s) while the
// "flash-lite" alias answered in 1-3 s, so lite is the default. Set GEMINI_MODEL (e.g. gemini-flash-latest) to change it.
export const DEFAULT_GEMINI_MODEL = "gemini-flash-lite-latest";
export const geminiModel = () => process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

/** Send one prompt and return the model's JSON reply, or throw AiProviderError. Nothing is sent without a key. */
export async function callGeminiJson(prompt: string, fetcher: typeof fetch = fetch, timeoutMs = 12_000): Promise<unknown> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new AiProviderError("unconfigured");

  let response: Response;
  try {
    response = await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel())}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0 }
      }),
      signal: AbortSignal.timeout(timeoutMs)
    });
  } catch (error) {
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) throw new AiProviderError("timeout");
    throw new AiProviderError("unavailable");
  }
  if (!response.ok) {
    // Log only the HTTP status and Google's error code (never the prompt, the reply or the key) so failures can be diagnosed.
    const code = await response.json().then((body: { error?: { status?: string } }) => body?.error?.status ?? "", () => "");
    console.warn(`Gemini request failed: HTTP ${response.status} ${code} (model ${geminiModel()})`.trim());
    // 503 UNAVAILABLE is Google's "model overloaded" reply, which is temporary, so it is reported as busy like a 429.
    if (response.status === 429 || response.status === 503) throw new AiProviderError("rate_limit");
    if (response.status === 401 || response.status === 403) throw new AiProviderError("credentials");
    throw new AiProviderError("unavailable");
  }

  try {
    const envelope = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> } }> };
    // Newer models can split a reply into several parts; join the answer parts and skip any "thought" parts.
    const output = envelope.candidates?.[0]?.content?.parts?.filter(part => !part.thought).map(part => part.text ?? "").join("");
    if (!output) throw new Error("empty output");
    return JSON.parse(output);
  } catch {
    throw new AiProviderError("invalid_output");
  }
}
