import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createUserStore } from "../src/store.js";
import { AuthStore } from "../src/auth.js";

const FIVE_MB = 5 * 1024 * 1024;
const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const readBytes = (response: any, callback: (error: Error | null, body?: Buffer) => void) => {
  const chunks: Buffer[] = [];
  response.on("data", (chunk: Buffer) => chunks.push(chunk));
  response.on("end", () => callback(null, Buffer.concat(chunks)));
};

let dataDirectory: string;
let auth: AuthStore;
let app: ReturnType<typeof createApp>;
let agent: ReturnType<typeof request.agent>;

beforeEach(async () => {
  dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-profile-test-"));
  auth = new AuthStore(join(dataDirectory, "accounts.json"));
  app = createApp(auth, dataDirectory);
  agent = request.agent(app);
  await agent.post("/api/auth/register").send({ fullName: "Demo Job Seeker", email: "demo@example.com", password: "Demo-password-123" }).expect(201);
});

afterEach(() => rmSync(dataDirectory, { recursive: true, force: true }));

describe("profile API", () => {
  it("returns the authenticated user's profile", async () => {
    const response = await agent.get("/api/profile");
    expect(response.status).toBe(200);
    expect(response.body.fullName).toBe("Demo Job Seeker");
  });

  it("persists valid profile edits across an app restart", async () => {
    await agent.put("/api/profile").send({
      fullName: "Ahmad Malli", headline: "Computer Engineering Student", location: "Montreal, QC", skills: ["TypeScript", "GitHub"]
    }).expect(200);

    const restartedApp = createApp(new AuthStore(join(dataDirectory, "accounts.json")), dataDirectory);
    const restartedAgent = request.agent(restartedApp);
    await restartedAgent.post("/api/auth/login").send({ email: "demo@example.com", password: "Demo-password-123" }).expect(200);
    const recovered = await restartedAgent.get("/api/profile");

    expect(recovered.status).toBe(200);
    expect(recovered.body).toMatchObject({ fullName: "Ahmad Malli", skills: ["TypeScript", "GitHub"] });
  });

  it("rejects invalid profiles without replacing the saved profile", async () => {
    const response = await agent.put("/api/profile").send({ fullName: "A", headline: "", location: "", skills: [] });
    expect(response.status).toBe(400);
    expect((await agent.get("/api/profile")).body.fullName).toBe("Demo Job Seeker");
  });

  it("keeps profile data isolated between accounts", async () => {
    await agent.put("/api/profile").send({ fullName: "First User", headline: "Engineer", location: "Montreal", skills: ["A"] }).expect(200);
    const other = request.agent(app);
    await other.post("/api/auth/register").send({ fullName: "Other User", email: "other@example.com", password: "Other-password-123" }).expect(201);
    const response = await other.get("/api/profile");
    expect(response.body.fullName).toBe("Other User");
    expect(response.body.skills).toEqual([]);
  });
});

describe("resume API", () => {
  it("stores actual PDF bytes outside the response metadata and allows the owner to download them", async () => {
    const bytes = Buffer.from("synthetic PDF bytes");
    const uploaded = await agent.post("/api/resumes").attach("resume", bytes, { filename: "demo-resume.pdf", contentType: "application/pdf" }).expect(201);
    expect(uploaded.body.originalName).toBe("demo-resume.pdf");
    expect(uploaded.body.size).toBe(bytes.length);
    expect(uploaded.body.currentVersionId).toBeTruthy();
    const content = await agent.get(`/api/resumes/${uploaded.body.id}/versions/${uploaded.body.currentVersionId}/content`).buffer(true).parse(readBytes);
    expect(content.status).toBe(200);
    expect(content.body).toEqual(bytes);
  });

  it("views a PDF inline only for its owner and keeps downloads as attachments", async () => {
    const uploaded = await agent.post("/api/resumes").attach("resume", Buffer.from("%PDF-1.4 synthetic"), { filename: "resume.pdf", contentType: "application/pdf" }).expect(201);
    const url = `/api/resumes/${uploaded.body.id}/versions/${uploaded.body.currentVersionId}/content`;
    const viewed = await agent.get(`${url}?view=1`).expect(200);
    expect(viewed.headers["content-disposition"]).toMatch(/^inline/);
    expect(viewed.headers["cache-control"]).toBe("private, no-store");
    expect(viewed.headers["x-content-type-options"]).toBe("nosniff");
    const downloaded = await agent.get(url).expect(200);
    expect(downloaded.headers["content-disposition"]).toMatch(/^attachment/);
    await request(app).get(`${url}?view=1`).expect(401);
    const other = request.agent(app);
    await other.post("/api/auth/register").send({ fullName: "Other User", email: "viewer@example.com", password: "Other-password-123" }).expect(201);
    await other.get(`${url}?view=1`).expect(404);
  });

  it("replaces a resume under the same id while keeping old immutable versions downloadable", async () => {
    const firstBytes = Buffer.from("first synthetic version");
    const secondBytes = Buffer.from("second synthetic version");
    const first = await agent.post("/api/resumes").attach("resume", firstBytes, { filename: "first.pdf", contentType: "application/pdf" }).expect(201);
    const second = await agent.post(`/api/resumes/${first.body.id}/versions`).attach("resume", secondBytes, { filename: "updated.pdf", contentType: "application/pdf" }).expect(200);

    expect(second.body.id).toBe(first.body.id);
    expect(second.body.currentVersionId).not.toBe(first.body.currentVersionId);
    expect(second.body.versions).toHaveLength(2);
    const oldContent = await agent.get(`/api/resumes/${first.body.id}/versions/${first.body.currentVersionId}/content`).buffer(true).parse(readBytes);
    const currentContent = await agent.get(`/api/resumes/${second.body.id}/versions/${second.body.currentVersionId}/content`).buffer(true).parse(readBytes);
    expect(oldContent.body).toEqual(firstBytes);
    expect(currentContent.body).toEqual(secondBytes);
  });

  it("does not change the current resume when a replacement upload is invalid", async () => {
    const first = await agent.post("/api/resumes").attach("resume", Buffer.from("valid prior bytes"), { filename: "resume.pdf", contentType: "application/pdf" }).expect(201);
    await agent.post(`/api/resumes/${first.body.id}/versions`).attach("resume", Buffer.from("not allowed"), { filename: "notes.txt", contentType: "text/plain" }).expect(400);
    await agent.post(`/api/resumes/${first.body.id}/versions`).attach("resume", Buffer.alloc(FIVE_MB + 1), { filename: "large.pdf", contentType: "application/pdf" }).expect(413);
    const priorContent = await agent.get(`/api/resumes/${first.body.id}/versions/${first.body.currentVersionId}/content`).buffer(true).parse(readBytes).expect(200);
    expect(priorContent.body).toEqual(Buffer.from("valid prior bytes"));
    const listed = await agent.get("/api/resumes").expect(200);
    expect(listed.body[0].currentVersionId).toBe(first.body.currentVersionId);
  });

  it("rejects unsupported file types and uploads over 5 MB", async () => {
    await agent.post("/api/resumes").attach("resume", Buffer.from("not a resume"), { filename: "notes.txt", contentType: "text/plain" }).expect(400);
    await agent.post("/api/resumes").attach("resume", Buffer.alloc(FIVE_MB + 1), { filename: "too-big.pdf", contentType: "application/pdf" }).expect(413);
    expect((await agent.get("/api/resumes")).body).toHaveLength(0);
  });

  it("keeps resume bytes and metadata available after restart", async () => {
    const bytes = Buffer.from("restart-safe synthetic resume");
    const uploaded = await agent.post("/api/resumes").attach("resume", bytes, { filename: "restart.pdf", contentType: "application/pdf" }).expect(201);
    const restartedApp = createApp(new AuthStore(join(dataDirectory, "accounts.json")), dataDirectory);
    const restartedAgent = request.agent(restartedApp);
    await restartedAgent.post("/api/auth/login").send({ email: "demo@example.com", password: "Demo-password-123" }).expect(200);
    const recovered = await restartedAgent.get("/api/resumes").expect(200);
    expect(recovered.body[0].currentVersionId).toBe(uploaded.body.currentVersionId);
    const content = await restartedAgent.get(`/api/resumes/${uploaded.body.id}/versions/${uploaded.body.currentVersionId}/content`).buffer(true).parse(readBytes);
    expect(content.body).toEqual(bytes);
  });

  it("blocks another account from listing, downloading, replacing or deleting a resume", async () => {
    const uploaded = await agent.post("/api/resumes").attach("resume", Buffer.from("private"), { filename: "private.pdf", contentType: "application/pdf" }).expect(201);
    const other = request.agent(app);
    await other.post("/api/auth/register").send({ fullName: "Other User", email: "other@example.com", password: "Other-password-123" }).expect(201);
    expect((await other.get("/api/resumes")).body).toEqual([]);
    await other.get(`/api/resumes/${uploaded.body.id}/versions/${uploaded.body.currentVersionId}/content`).expect(404);
    await other.post(`/api/resumes/${uploaded.body.id}/versions`).attach("resume", Buffer.from("stolen"), { filename: "replacement.pdf", contentType: "application/pdf" }).expect(404);
    await other.delete(`/api/resumes/${uploaded.body.id}`).expect(404);
  });

  it("removes a resume from the owner's library without deleting retained version history", async () => {
    const uploaded = await agent.post("/api/resumes").attach("resume", Buffer.from("retained for references"), { filename: "resume.pdf", contentType: "application/pdf" }).expect(201);
    await agent.delete(`/api/resumes/${uploaded.body.id}`).expect(204);
    expect((await agent.get("/api/resumes")).body).toEqual([]);
    await agent.get(`/api/resumes/${uploaded.body.id}/versions/${uploaded.body.currentVersionId}/content`).expect(404);
  });

  it("returns 404 for an unknown resume id", async () => {
    await agent.delete("/api/resumes/does-not-exist").expect(404);
  });
});


it("preserves commits made after a second request constructs its store", () => {
  const first = createUserStore("synthetic-user", "Demo User", dataDirectory);
  const second = createUserStore("synthetic-user", "Demo User", dataDirectory);
  const file = { originalname: "resume.pdf", mimetype: "application/pdf", size: 3, buffer: Buffer.from("pdf") } as Express.Multer.File;
  const resume = first.resumeStore.add(file);
  second.profileStore.update({ fullName: "Updated User", headline: "Engineer", location: "Montreal", skills: [] });
  const recovered = createUserStore("synthetic-user", "Demo User", dataDirectory);
  expect(recovered.resumeStore.list()[0].id).toBe(resume.id);
  expect(recovered.profileStore.get().fullName).toBe("Updated User");
});
