import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import request from "supertest";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";
import { ApplicationRepository, APPLICATION_STATUSES } from "../src/repositories/applications.js";

it("enforces duplicate applications and keeps the submitted resume version immutable after replacement and archival", async () => {
  const db = database(); const dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-constraints-"));
  try {
    const app = createApp({ db, dataDirectory }); const candidate = request.agent(app);
    const registered = await candidate.post("/api/auth/register").send({ fullName: "Candidate", email: "candidate@example.com", password: "Candidate-password-123" }).expect(201);
    const resume = await candidate.post("/api/resumes").attach("resume", Buffer.from("original"), { filename: "original.pdf", contentType: "application/pdf" }).expect(201);
    const recruiterId = "50000000-0000-4000-8000-000000000001";
    const jobId = "60000000-0000-4000-8000-000000000001";
    await db.query(`INSERT INTO "User" (id, email, "fullName", "passwordSalt", "passwordHash", role, "companyName", "createdAt", "updatedAt") VALUES ($1, 'owner@example.com', 'Owner', 'salt', 'hash', 'recruiter', 'Example Labs', NOW(), NOW())`, [recruiterId]);
    await db.query(`INSERT INTO "Job" (id, "ownerId", title, "companyName", location, category, description, status, "createdAt", "updatedAt") VALUES ($1, $2, 'Developer', 'Example Labs', 'Montreal', 'Software', 'Synthetic role for constraint testing.', 'active', NOW(), NOW())`, [jobId, recruiterId]);
    const applications = new ApplicationRepository(db);
    const submitted = await applications.submit({ candidateId: registered.body.id, jobId, resumeVersionId: resume.body.currentVersionId });
    expect(submitted?.status).toBe("Applied");
    expect(await applications.submit({ candidateId: registered.body.id, jobId, resumeVersionId: resume.body.currentVersionId })).toBeNull();
    await expect(db.query(`INSERT INTO "Application" (id, "candidateId", "jobId", "resumeVersionId", status, "submittedAt", "updatedAt") VALUES (gen_random_uuid(), $1, $2, $3, 'Applied', NOW(), NOW())`, [registered.body.id, jobId, resume.body.currentVersionId])).rejects.toMatchObject({ code: "23505" });

    const replacement = await candidate.post(`/api/resumes/${resume.body.id}/versions`).attach("resume", Buffer.from("replacement"), { filename: "replacement.pdf", contentType: "application/pdf" }).expect(200);
    expect(replacement.body.currentVersionId).not.toBe(resume.body.currentVersionId);
    await candidate.delete(`/api/resumes/${resume.body.id}`).expect(204);
    const reference = await db.query<{ resumeVersionId: string }>(`SELECT "resumeVersionId" FROM "Application" WHERE id = $1`, [submitted!.id]);
    expect(reference.rows[0].resumeVersionId).toBe(resume.body.currentVersionId);
    await expect(db.query(`DELETE FROM "ResumeVersion" WHERE id = $1`, [resume.body.currentVersionId])).rejects.toMatchObject({ code: "23503" });
  } finally { rmSync(dataDirectory, { recursive: true, force: true }); }
});

it("defines exactly the five agreed application statuses", async () => {
  const values = await database().query<{ enumlabel: string }>(
    `SELECT e.enumlabel FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid WHERE t.typname = 'ApplicationStatus' ORDER BY e.enumsortorder`
  );
  expect(values.rows.map(row => row.enumlabel)).toEqual(APPLICATION_STATUSES);
});
