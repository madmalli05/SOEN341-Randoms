import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { database } from "../src/database.js";

const readBytes = (response: unknown, callback: (error: Error | null, body?: Buffer) => void) => {
  // supertest passes the raw response stream to the parser; the type is narrowed here, not inferred.
  const stream = response as NodeJS.ReadableStream;
  const chunks: Buffer[] = [];
  stream.on("data", (chunk: Buffer) => chunks.push(chunk));
  stream.on("end", () => callback(null, Buffer.concat(chunks)));
};

it("recovers profile, PDF/DOCX bytes and submitted archived versions after an actual server process restart", async () => {
  const dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-process-test-"));
  const password = "Synthetic-password-123";
  let child: ChildProcess | undefined;
  const stop = async () => {
    if (child && child.exitCode === null && child.signalCode === null) {
      const exited = once(child, "exit");
      child.kill("SIGTERM");
      await exited;
    }
    child = undefined;
  };
  const start = async () => {
    const socket = createServer();
    socket.listen(0, "127.0.0.1");
    await once(socket, "listening");
    const port = (socket.address() as { port: number }).port;
    await new Promise<void>((resolve, reject) => socket.close(error => error ? reject(error) : resolve()));
    child = spawn(process.execPath, ["--import", "tsx", "src/index.ts"], {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL, CAREERCONNECT_DATA_DIR: dataDirectory, PORT: String(port) },
      stdio: ["ignore", "pipe", "pipe"]
    });
    await new Promise<void>((resolve, reject) => {
      let output = "";
      const timer = setTimeout(() => reject(new Error(`Server startup timed out: ${output}`)), 10000);
      const failed = (error: Error) => { clearTimeout(timer); reject(error); };
      child!.once("error", failed);
      child!.once("exit", code => failed(new Error(`Server exited (${code}): ${output}`)));
      child!.stderr!.on("data", data => { output += data; });
      child!.stdout!.on("data", data => {
        output += data;
        if (output.includes("CareerConnect API listening")) { clearTimeout(timer); resolve(); }
      });
    });
    const url = `http://127.0.0.1:${port}`;
    await request(url).get("/api/health").expect(200);
    return url;
  };
  try {
    let url = await start();
    const firstPid = child!.pid;
    let candidate = request.agent(url);
    await candidate.post("/api/auth/register").send({ fullName: "Restart Candidate", email: "restart@example.com", password }).expect(201);
    const profile = { fullName: "Saved Candidate", headline: "Persistence test", location: "Montreal", skills: ["PostgreSQL", "TypeScript"] };
    await candidate.put("/api/profile").send(profile).expect(200);
    const originalBytes = Buffer.from("%PDF-1.4 submitted original");
    const replacementBytes = Buffer.from("%PDF-1.4 replacement");
    const docxBytes = Buffer.from("synthetic DOCX upload fixture");
    const pdf = (await candidate.post("/api/resumes").attach("resume", originalBytes, { filename: "original.pdf", contentType: "application/pdf" }).expect(201)).body;
    const docx = (await candidate.post("/api/resumes").attach("resume", docxBytes, { filename: "resume.docx", contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }).expect(201)).body;
    const recruiterAccount = (await request(url).post("/api/auth/register").send({ fullName: "Restart Recruiter", email: "restart-recruiter@example.com", password }).expect(201)).body;
    await database().query(`UPDATE "User" SET role = 'recruiter' WHERE id = $1`, [recruiterAccount.id]);
    const jobId = "50000000-0000-4000-8000-000000000050";
    await database().query(`INSERT INTO "Job" (id, "ownerId", title, "companyName", location, category, description, status, "createdAt", "updatedAt")
      VALUES ($1, $2, 'Test role', 'Synthetic', 'Montreal', 'Software', 'Synthetic posting', 'active', NOW(), NOW())`, [jobId, recruiterAccount.id]);
    const application = (await candidate.post(`/api/jobs/${jobId}/applications`).send({ resumeId: pdf.id, resumeVersionId: pdf.currentVersionId }).expect(201)).body;
    const replacement = (await candidate.post(`/api/resumes/${pdf.id}/versions`).attach("resume", replacementBytes, { filename: "replacement.pdf", contentType: "application/pdf" }).expect(200)).body;
    expect(replacement.id).toBe(pdf.id);

    await stop();
    url = await start();
    expect(child!.pid).not.toBe(firstPid);
    candidate = request.agent(url);
    await candidate.post("/api/auth/login").send({ email: "restart@example.com", password }).expect(200);
    expect((await candidate.get("/api/profile").expect(200)).body).toMatchObject(profile);
    expect((await candidate.get("/api/resumes").expect(200)).body).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: pdf.id, currentVersionId: replacement.currentVersionId }),
      expect.objectContaining({ id: docx.id, currentVersionId: docx.currentVersionId })
    ]));
    const contentUrl = (id: string, version: string) => `/api/resumes/${id}/versions/${version}/content`;
    for (const [id, version, expected] of [[pdf.id, pdf.currentVersionId, originalBytes], [pdf.id, replacement.currentVersionId, replacementBytes], [docx.id, docx.currentVersionId, docxBytes]] as const) {
      const downloaded = await candidate.get(contentUrl(id, version)).buffer(true).parse(readBytes).expect(200);
      expect(downloaded.body).toEqual(expected);
    }
    const docxView = await candidate.get(`${contentUrl(docx.id, docx.currentVersionId)}?view=1`).expect(200);
    expect(docxView.headers["content-disposition"]).toMatch(/^attachment/);
    await candidate.delete(`/api/resumes/${pdf.id}`).expect(204);
    await stop();
    url = await start();
    candidate = request.agent(url);
    await candidate.post("/api/auth/login").send({ email: "restart@example.com", password }).expect(200);
    expect((await candidate.get("/api/resumes").expect(200)).body.map((r: { id: string }) => r.id)).toEqual([docx.id]);
    await candidate.get(contentUrl(pdf.id, pdf.currentVersionId)).expect(404);
    const recruiter = request.agent(url);
    await recruiter.post("/api/auth/login").send({ email: "restart-recruiter@example.com", password }).expect(200);
    const retained = await recruiter.get(contentUrl(pdf.id, pdf.currentVersionId)).buffer(true).parse(readBytes).expect(200);
    expect(retained.body).toEqual(originalBytes);
    expect((await recruiter.get(`/api/applications/${application.id}`).expect(200)).body.resume.versionId).toBe(pdf.currentVersionId);
    await recruiter.get(contentUrl(pdf.id, replacement.currentVersionId)).expect(404);
  } finally { await stop(); rmSync(dataDirectory, { recursive: true, force: true }); }
}, 30000);
