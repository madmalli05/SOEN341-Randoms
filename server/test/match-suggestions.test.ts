import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";
import { generateMatchSuggestions, MatchProviderError, type MatchPayload, type MatchResult } from "../src/ai/matchSuggestions.js";

// Issue #92, extended in Sprint 4 (resume-based matching). Synthetic fixtures only; the AI provider is always mocked.
const PASSWORD = "Demo-password-123";
const JOB_ACTIVE = "92000000-0000-4000-8000-000000000001";
const JOB_CLOSED = "92000000-0000-4000-8000-000000000002";
const DESCRIPTION = "Build TypeScript services and maintain PostgreSQL databases. Help students with programming labs.";
// Phrase that appears in the synthetic resume fixture (also used by the resume feedback tests).
const RESUME_PHRASE = "Helped students with programming labs";
const RESUME_TEXT = `Software engineering student. ${RESUME_PHRASE}. Built TypeScript tools for coursework.`;
type Agent = ReturnType<typeof request.agent>;

describe("generateMatchSuggestions provider adapter", () => {
  const input: MatchPayload = {
    // "PostgreSQL" is not saved here on purpose: the gap "maintain PostgreSQL databases" must stay uncovered by a saved skill.
    profile: { skills: ["TypeScript", "Teamwork"] },
    job: { title: "Developer", category: "Engineering", description: DESCRIPTION },
    resume: { text: RESUME_TEXT }
  };
  const reply =(status: number, payload: unknown) =>
    ({ ok: status >= 200 && status < 300, status, json: async () => payload }) as Response;
  const envelope = (text: string) => ({ candidates: [{ content: { parts: [{ text }] } }] });
  const valid = {
    matches: [{ skill: "TypeScript", requirement: "Help students with programming labs", evidence: RESUME_PHRASE }],
    gaps: [{ requirement: "maintain PostgreSQL databases" }]
  };
  const original = process.env.GEMINI_API_KEY;

  beforeEach(() => { process.env.GEMINI_API_KEY = "test-only-placeholder"; });
  afterAll(() => {
    if (original === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = original;
  });

  it("returns evidence copied from the profile skills, job description and resume text", async () => {
    const fetcher = jest.fn().mockResolvedValue(reply(200, envelope(JSON.stringify(valid))));
    await expect(generateMatchSuggestions(input, fetcher)).resolves.toEqual(valid);
    const [, init] = fetcher.mock.calls[0];
    expect(init.headers["x-goog-api-key"]).toBe("test-only-placeholder");
    // The prompt carries exactly the payload the user previewed, and nothing else.
    expect(JSON.parse(init.body).contents[0].parts[0].text).toContain(JSON.stringify(input));
  });

  it("accepts evidence that differs from the resume only in case and spacing", async () => {
    const output = { ...valid, matches: [{ ...valid.matches[0], evidence: "helped   STUDENTS with programming labs" }] };
    await expect(generateMatchSuggestions(input, jest.fn().mockResolvedValue(reply(200, envelope(JSON.stringify(output))))))
      .resolves.toEqual(output);
  });

  it("accepts a requirement that differs from the job description only in case and spacing", async () => {
    const output = { ...valid, gaps: [{ requirement: "Maintain   POSTGRESQL databases" }] };
    await expect(generateMatchSuggestions(input, jest.fn().mockResolvedValue(reply(200, envelope(JSON.stringify(output))))))
      .resolves.toEqual(output);
  });

  // Sprint 4: a gap must not repeat something a saved skill already covers.
  it("removes a gap that a saved skill already covers and keeps one that no saved skill covers", async () => {
    const output = { matches: [], gaps: [{ requirement: "Build TypeScript services" }, { requirement: "maintain PostgreSQL databases" }] };
    const fetcher = jest.fn().mockResolvedValue(reply(200, envelope(JSON.stringify(output))));
    await expect(generateMatchSuggestions(input, fetcher)).resolves.toEqual({ matches: [], gaps: [{ requirement: "maintain PostgreSQL databases" }] });
  });

  it("compares a gap with saved skills by whole words and ignoring case", async () => {
    const wording = {
      profile: { skills: ["Go", "accessible web features"] },
      job: { title: "Developer", category: "Engineering", description: "Good communication and BUILD ACCESSIBLE WEB FEATURES." },
      resume: { text: RESUME_TEXT }
    };
    const output = { matches: [], gaps: [{ requirement: "BUILD ACCESSIBLE WEB FEATURES" }, { requirement: "Good communication" }] };
    const fetcher = jest.fn().mockResolvedValue(reply(200, envelope(JSON.stringify(output))));
    // Mixed case is covered by the saved skill; the saved skill "Go" is not a whole-word match for "Good".
    await expect(generateMatchSuggestions(wording, fetcher)).resolves.toEqual({ matches: [], gaps: [{ requirement: "Good communication" }] });
  });

  it("tells the model to pair a skill with a requirement only when the requirement names that skill or a synonym", async () => {
    const fetcher = jest.fn().mockResolvedValue(reply(200, envelope(JSON.stringify(valid))));
    await generateMatchSuggestions(input, fetcher);
    const [, init] = fetcher.mock.calls[0];
    // Unit tests cannot test what a model does with the rule; they only prove the rule is sent.
    expect(JSON.parse(init.body).contents[0].parts[0].text).toContain(
      "Pair a skill with a requirement only if the requirement names that skill or an obvious synonym; otherwise leave the requirement as a gap."
    );
  });

  it.each([
    ["an invented skill", { ...valid, matches: [{ ...valid.matches[0], skill: "Leadership" }] }],
    ["an invented requirement", { ...valid, matches: [{ ...valid.matches[0], requirement: "Lead a team of ten" }] }],
    ["evidence that is not in the resume", { ...valid, matches: [{ ...valid.matches[0], evidence: "led a team of ten engineers" }] }],
    ["an invented gap", { ...valid, gaps: [{ requirement: "Ten years of Kubernetes" }] }],
    ["extra fields such as a score", { ...valid, matches: [{ ...valid.matches[0], score: 97 }] }]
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

describe("match suggestions API (resume-based)", () => {
  const result: MatchResult = {
    matches: [{ skill: "TypeScript", requirement: "Help students with programming labs", evidence: RESUME_PHRASE }],
    gaps: [{ requirement: "maintain PostgreSQL databases" }]
  };
  const fixture = readFileSync(join(__dirname, "fixtures", "synthetic-resume.pdf"));
  let dataDirectory: string;
  let generate: jest.Mock<Promise<MatchResult>, [MatchPayload]>;
  let app: ReturnType<typeof createApp>;
  let candidate: Agent;
  let resumeId: string;
  let versionId: string;

  const register = async (agent: Agent, fullName: string, email: string) =>
    (await agent.post("/api/auth/register").send({ fullName, email, password: PASSWORD }).expect(201)).body as { id: string };
  const upload = async (agent: Agent) =>
    (await agent.post("/api/resumes").attach("resume", fixture, { filename: "resume.pdf", contentType: "application/pdf" }).expect(201)).body as { id: string; currentVersionId: string };
  const preview = (agent: Agent, ids = { resumeId, versionId }, jobId = JOB_ACTIVE) =>
    agent.get(`/api/jobs/${jobId}/match-suggestions/preview`).query(ids);
  const confirm = (agent: Agent, body: object, jobId = JOB_ACTIVE) => agent.post(`/api/jobs/${jobId}/match-suggestions`).send(body);
  const previewed = async (agent: Agent) => (await preview(agent).expect(200)).body as { payload: MatchPayload; digest: string };

  beforeEach(async () => {
    dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-match-test-"));
    generate = jest.fn<Promise<MatchResult>, [MatchPayload]>().mockResolvedValue(result);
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
    const uploaded = await upload(candidate);
    resumeId = uploaded.id;
    versionId = uploaded.currentVersionId;
  });

  afterEach(() => rmSync(dataDirectory, { recursive: true, force: true }));

  it("previews exactly what would be sent, with a digest, and calls no provider", async () => {
    const response = await preview(candidate).expect(200);
    expect(response.headers["cache-control"]).toBe("private, no-store");
    expect(response.body.payload.job).toEqual({ title: "Backend Developer", category: "Engineering", description: DESCRIPTION });
    expect(response.body.payload.profile).toEqual({ skills: ["TypeScript"] });
    expect(response.body.payload.resume.text).toContain(RESUME_PHRASE);
    expect(response.body.digest).toMatch(/^[0-9a-f]{64}$/);
    expect(generate).not.toHaveBeenCalled();
  });

  it("sends the previewed payload only after the user confirms its digest, and returns evidence and limitations", async () => {
    const { payload, digest } = await previewed(candidate);
    const response = await confirm(candidate, { resumeId, versionId, consent: true, digest }).expect(200);
    expect(response.headers["cache-control"]).toBe("no-store");
    expect(response.body).toMatchObject(result);
    expect(response.body.limitations).toHaveLength(3);
    expect(response.body.notice).toContain("The uploaded file itself was not sent");
    expect(generate).toHaveBeenCalledTimes(1);
    expect(generate).toHaveBeenCalledWith(payload);
  });

  it("rejects a digest that no longer matches the current payload with 409 and no provider call", async () => {
    await confirm(candidate, { resumeId, versionId, consent: true, digest: "a".repeat(64) }).expect(409);
    expect(generate).not.toHaveBeenCalled();
  });

  it("requires consent, a resume version and a digest before any provider call", async () => {
    const { digest } = await previewed(candidate);
    await confirm(candidate, { resumeId, versionId, digest }).expect(400);
    await confirm(candidate, { resumeId, versionId, consent: false, digest }).expect(400);
    await confirm(candidate, { resumeId, consent: true, digest }).expect(400);
    await confirm(candidate, { resumeId, versionId, consent: true }).expect(400);
    expect(generate).not.toHaveBeenCalled();
  });

  it("rejects another user's resume version on preview and on request", async () => {
    const other = request.agent(app);
    await register(other, "Other Candidate", "other@example.com");
    const foreign = await upload(other);
    const foreignIds = { resumeId: foreign.id, versionId: foreign.currentVersionId };
    await preview(candidate, foreignIds).expect(404);
    await confirm(candidate, { ...foreignIds, consent: true, digest: "a".repeat(64) }).expect(404);
    expect(generate).not.toHaveBeenCalled();
  });

  it("rejects closed, unknown and malformed job ids without calling the provider", async () => {
    const { digest } = await previewed(candidate);
    await confirm(candidate, { resumeId, versionId, consent: true, digest }, JOB_CLOSED).expect(404);
    await confirm(candidate, { resumeId, versionId, consent: true, digest }, "92000000-0000-4000-8000-000000000099").expect(404);
    await confirm(candidate, { resumeId, versionId, consent: true, digest }, "not-a-uuid").expect(404);
    expect(generate).not.toHaveBeenCalled();
  });

  it("asks for saved skills before previewing or sending", async () => {
    await candidate.put("/api/profile").send({ fullName: "Demo Candidate", headline: "Student developer", location: "Montreal, QC", skills: [] }).expect(200);
    const response = await preview(candidate).expect(400);
    expect(response.body.error).toMatch(/skill/);
    expect(generate).not.toHaveBeenCalled();
  });

  it("denies recruiters and anonymous users", async () => {
    const recruiter = request.agent(app);
    await recruiter.post("/api/auth/login").send({ email: "recruiter@example.com", password: PASSWORD }).expect(200);
    await preview(recruiter).expect(403);
    await confirm(recruiter, { resumeId, versionId, consent: true, digest: "a".repeat(64) }).expect(403);
    await preview(request.agent(app)).expect(401);
    expect(generate).not.toHaveBeenCalled();
  });

  it("limits confirmed requests to five per hour", async () => {
    const { digest } = await previewed(candidate);
    for (let i = 0; i < 5; i++) await confirm(candidate, { resumeId, versionId, consent: true, digest }).expect(200);
    await confirm(candidate, { resumeId, versionId, consent: true, digest }).expect(429);
    expect(generate).toHaveBeenCalledTimes(5);
  });

  it.each([["unconfigured", 503], ["timeout", 502], ["rate_limit", 429], ["credentials", 502], ["invalid_output", 502]] as const)(
    "returns a recoverable %s message and leaves search usable", async (kind, status) => {
      const { digest } = await previewed(candidate);
      generate.mockRejectedValueOnce(new MatchProviderError(kind));
      const response = await confirm(candidate, { resumeId, versionId, consent: true, digest }).expect(status);
      expect(response.body.error).toEqual(expect.any(String));
      expect(response.body.error).not.toMatch(/key|gemini|stack/i);
      await candidate.get("/api/jobs").expect(200);
    }
  );
});
