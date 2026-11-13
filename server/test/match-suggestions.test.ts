import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";
import { generateMatchSuggestions, MatchProviderError, type MatchInput, type MatchResult } from "../src/ai/matchSuggestions.js";

// Issue #92. Synthetic fixtures only; the AI provider is always mocked and no real key is used.
const PASSWORD = "Demo-password-123";
const JOB_ACTIVE = "92000000-0000-4000-8000-000000000001";
const JOB_CLOSED = "92000000-0000-4000-8000-000000000002";
const DESCRIPTION = "Build TypeScript services and maintain PostgreSQL databases.";
type Agent = ReturnType<typeof request.agent>;

describe("generateMatchSuggestions provider adapter", () => {
  const input: MatchInput = {
    profile: { skills: ["TypeScript", "PostgreSQL"] },
    job: { title: "Developer", category: "Engineering", description: DESCRIPTION }
  };
  const reply = (status: number, payload: unknown) =>
    ({ ok: status >= 200 && status < 300, status, json: async () => payload }) as Response;
  const envelope = (text: string) => ({ candidates: [{ content: { parts: [{ text }] } }] });
  const original = process.env.GEMINI_API_KEY;

  beforeEach(() => { process.env.GEMINI_API_KEY = "test-only-placeholder"; });
  afterAll(() => {
    if (original === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = original;
  });

  it("returns evidence copied exactly from the profile skills and job description", async () => {
    const output = { matches: [{ skill: "TypeScript", requirement: "Build TypeScript services" }], gaps: [{ requirement: "maintain PostgreSQL databases" }] };
    const fetcher = jest.fn().mockResolvedValue(reply(200, envelope(JSON.stringify(output))));
    await expect(generateMatchSuggestions(input, fetcher)).resolves.toEqual(output);
    const [, init] = fetcher.mock.calls[0];
    expect(init.headers["x-goog-api-key"]).toBe("test-only-placeholder");
    // The prompt carries only the minimal fields; no identifiers are added by the adapter.
    expect(JSON.parse(init.body).contents[0].parts[0].text).toContain(JSON.stringify({ profile: input.profile, job: input.job }));
  });

  it.each([
    ["an invented skill", { matches: [{ skill: "Leadership", requirement: "Build TypeScript services" }], gaps: [] }],
    ["an invented requirement", { matches: [{ skill: "TypeScript", requirement: "Lead a team of ten" }], gaps: [] }],
    ["an invented gap", { matches: [], gaps: [{ requirement: "Ten years of Kubernetes" }] }],
    ["extra fields such as a score", { matches: [{ skill: "TypeScript", requirement: "Build TypeScript services", score: 97 }], gaps: [] }]
  ])("rejects output containing %s", async (_label, output) => {
    const fetcher = jest.fn().mockResolvedValue(reply(200, envelope(JSON.stringify(output))));
    await expect(generateMatchSuggestions(input, fetcher)).rejects.toMatchObject({ kind: "invalid_output" });
  });

  it("rejects malformed or empty provider output", async () => {
    await expect(generateMatchSuggestions(input, jest.fn().mockResolvedValue(reply(200, envelope("not json"))))).rejects.toMatchObject({ kind: "invalid_output" });
    await expect(generateMatchSuggestions(input, jest.fn().mockResolvedValue(reply(200, { candidates: [] })))).rejects.toMatchObject({ kind: "invalid_output" });
  });

  it.each([[429, "rate_limit"], [401, "credentials"], [403, "credentials"], [500, "unavailable"]] as const)(
    "maps provider HTTP %s to %s", async (status, kind) => {
      await expect(generateMatchSuggestions(input, jest.fn().mockResolvedValue(reply(status, {})))).rejects.toMatchObject({ kind });
    }
  );

  it("maps timeouts and network failures to recoverable errors", async () => {
    const timeout = Object.assign(new Error("deadline"), { name: "TimeoutError" });
    await expect(generateMatchSuggestions(input, jest.fn().mockRejectedValue(timeout))).rejects.toMatchObject({ kind: "timeout" });
    await expect(generateMatchSuggestions(input, jest.fn().mockRejectedValue(new TypeError("fetch failed")))).rejects.toMatchObject({ kind: "unavailable" });
  });

  it("never calls the provider without a server-side key", async () => {
    delete process.env.GEMINI_API_KEY;
    const fetcher = jest.fn();
    await expect(generateMatchSuggestions(input, fetcher)).rejects.toMatchObject({ kind: "unconfigured" });
    expect(fetcher).not.toHaveBeenCalled();
  });
});

describe("POST /api/jobs/:jobId/match-suggestions", () => {
  const result: MatchResult = { matches: [{ skill: "TypeScript", requirement: "Build TypeScript services" }], gaps: [{ requirement: "maintain PostgreSQL databases" }] };
  let dataDirectory: string;
  let generate: jest.Mock<Promise<MatchResult>, [MatchInput]>;
  let app: ReturnType<typeof createApp>;
  let candidate: Agent;
  let resumeId: string;

  const register = async (agent: Agent, fullName: string, email: string) =>
    (await agent.post("/api/auth/register").send({ fullName, email, password: PASSWORD }).expect(201)).body as { id: string };
  const upload = async (agent: Agent) =>
    (await agent.post("/api/resumes").attach("resume", Buffer.from("%PDF-1.4 synthetic"), { filename: "resume.pdf", contentType: "application/pdf" }).expect(201)).body as { id: string };
  const ask = (agent: Agent, body: object, jobId = JOB_ACTIVE) => agent.post(`/api/jobs/${jobId}/match-suggestions`).send(body);

  beforeEach(async () => {
    dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-match-test-"));
    generate = jest.fn<Promise<MatchResult>, [MatchInput]>().mockResolvedValue(result);
    app = createApp({ dataDirectory, matchSuggestions: generate });
    const recruiter = await register(request.agent(app), "Demo Recruiter", "recruiter@example.com");
    await database().query(`UPDATE "User" SET role = 'recruiter', "companyName" = 'Example Labs' WHERE id = $1`, [recruiter.id]);
    for (const [id, status] of [[JOB_ACTIVE, "active"], [JOB_CLOSED, "closed"]]) {
      await database().query(
        `INSERT INTO "Job" (id, "ownerId", title, "companyName", location, category, description, status, "createdAt", "updatedAt")
         VALUES ($1, $2, 'Backend Developer', 'Example Labs', 'Montreal, QC', 'Engineering', $3, $4, NOW(), NOW())`,
        [id, recruiter.id, DESCRIPTION, status]
      );
    }
    candidate = request.agent(app);
    await register(candidate, "Demo Candidate", "candidate@example.com");
    await candidate.put("/api/profile").send({ fullName: "Demo Candidate", headline: "Student developer", location: "Montreal, QC", skills: ["TypeScript"] }).expect(200);
    resumeId = (await upload(candidate)).id;
  });

  afterEach(() => rmSync(dataDirectory, { recursive: true, force: true }));

  it("returns uncached suggestions built only from saved skills and the active job", async () => {
    const response = await ask(candidate, { resumeId, consent: true }).expect(200);
    expect(response.headers["cache-control"]).toBe("no-store");
    expect(response.body).toMatchObject(result);
    expect(response.body.notice).toContain("resume file is not sent");
    expect(generate).toHaveBeenCalledTimes(1);
    // No email, name, account id, headline, location or resume content reaches the provider.
    expect(generate).toHaveBeenCalledWith({ job: { title: "Backend Developer", category: "Engineering", description: DESCRIPTION }, profile: { skills: ["TypeScript"] } });
  });

  it("does not persist suggestions or change applications", async () => {
    await ask(candidate, { resumeId, consent: true }).expect(200);
    expect((await candidate.get("/api/applications").expect(200)).body).toEqual([]);
    expect((await candidate.get("/api/profile").expect(200)).body.skills).toEqual(["TypeScript"]);
  });

  it("requires explicit consent and a resume choice before any provider call", async () => {
    await ask(candidate, { resumeId }).expect(400);
    await ask(candidate, { resumeId, consent: false }).expect(400);
    await ask(candidate, { consent: true }).expect(400);
    expect(generate).not.toHaveBeenCalled();
  });

  it("rejects another user's resume without calling the provider", async () => {
    const other = request.agent(app);
    await register(other, "Other Candidate", "other@example.com");
    const foreignResume = await upload(other);
    await ask(candidate, { resumeId: foreignResume.id, consent: true }).expect(404);
    expect(generate).not.toHaveBeenCalled();
  });

  it("rejects closed, unknown and malformed job ids without calling the provider", async () => {
    await ask(candidate, { resumeId, consent: true }, JOB_CLOSED).expect(404);
    await ask(candidate, { resumeId, consent: true }, "92000000-0000-4000-8000-000000000099").expect(404);
    await ask(candidate, { resumeId, consent: true }, "not-a-uuid").expect(404);
    expect(generate).not.toHaveBeenCalled();
  });

  it("asks for saved skills before calling the provider", async () => {
    await candidate.put("/api/profile").send({ fullName: "Demo Candidate", headline: "Student developer", location: "Montreal, QC", skills: [] }).expect(200);
    const response = await ask(candidate, { resumeId, consent: true }).expect(400);
    expect(response.body.error).toMatch(/skill/);
    expect(generate).not.toHaveBeenCalled();
  });

  it("denies recruiters and anonymous users", async () => {
    const recruiter = request.agent(app);
    await recruiter.post("/api/auth/login").send({ email: "recruiter@example.com", password: PASSWORD }).expect(200);
    await ask(recruiter, { resumeId, consent: true }).expect(403);
    await ask(request.agent(app), { resumeId, consent: true }).expect(401);
    expect(generate).not.toHaveBeenCalled();
  });

  it.each([["unconfigured", 503], ["timeout", 502], ["rate_limit", 429], ["credentials", 502], ["invalid_output", 502]] as const)(
    "returns a recoverable %s message and leaves search usable", async (kind, status) => {
      generate.mockRejectedValueOnce(new MatchProviderError(kind));
      const response = await ask(candidate, { resumeId, consent: true }).expect(status);
      expect(response.body.error).toEqual(expect.any(String));
      expect(response.body.error).not.toMatch(/key|gemini|stack/i);
      await candidate.get("/api/jobs").expect(200);
    }
  );
});
