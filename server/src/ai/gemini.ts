// Shared server-side Gemini call used by job matching (#92) and resume feedback (US-13).
// The API key never leaves the server. Callers validate the parsed JSON against their own schema.

export class AiProviderError extends Error {
  constructor(readonly kind: "unconfigured" | "timeout" | "rate_limit" | "credentials" | "unavailable" | "invalid_output") {
    super(kind);
  }
}

export const geminiModel = () => process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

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
  if (response.status === 429) throw new AiProviderError("rate_limit");
  if (response.status === 401 || response.status === 403) throw new AiProviderError("credentials");
  if (!response.ok) throw new AiProviderError("unavailable");

  try {
    const envelope = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const output = envelope.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!output) throw new Error("empty output");
    return JSON.parse(output);
  } catch {
    throw new AiProviderError("invalid_output");
  }
}
