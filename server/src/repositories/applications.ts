import type { Database } from "../database.js";

export const APPLICATION_STATUSES = ["Applied", "Under Review", "Interview", "Offered", "Rejected"] as const;
export type ApplicationStatus = typeof APPLICATION_STATUSES[number];

export class ApplicationRepository {
  constructor(private readonly db: Database) {}

  async submit(input: { candidateId: string; jobId: string; resumeVersionId: string; coverLetter?: string }) {
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");
      const eligible = await client.query(
        `SELECT 1 FROM "Job" j JOIN "ResumeVersion" v ON v.id = $3 JOIN "Resume" r ON r.id = v."resumeId"
         WHERE j.id = $2 AND j.status = 'active' AND r."ownerId" = $1 AND r."deletedAt" IS NULL`,
        [input.candidateId, input.jobId, input.resumeVersionId]
      );
      if (!eligible.rowCount) { await client.query("ROLLBACK"); return null; }
      const duplicate = await client.query(`SELECT 1 FROM "Application" WHERE "candidateId" = $1 AND "jobId" = $2`, [input.candidateId, input.jobId]);
      if (duplicate.rowCount) { await client.query("ROLLBACK"); return null; }
      const application = await client.query<{ id: string; status: ApplicationStatus; submittedAt: Date }>(
        `INSERT INTO "Application" (id, "candidateId", "jobId", "resumeVersionId", "coverLetter", status, "submittedAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, $3, $4, 'Applied', NOW(), NOW())
         RETURNING id, status, "submittedAt"`,
        [input.candidateId, input.jobId, input.resumeVersionId, input.coverLetter ?? null]
      );
      await client.query(
        `INSERT INTO "ApplicationStatusEvent" (id, "applicationId", status, "changedAt", "changedById") VALUES (gen_random_uuid(), $1, 'Applied', NOW(), $2)`,
        [application.rows[0].id, input.candidateId]
      );
      await client.query("COMMIT");
      return { ...application.rows[0], submittedAt: application.rows[0].submittedAt.toISOString() };
    } catch (error) {
      await client.query("ROLLBACK");
      if ((error as { code?: string }).code === "23505") return null;
      throw error;
    } finally { client.release(); }
  }

  async listForCandidate(candidateId: string) {
    return (await this.db.query(
      `SELECT a.id, a."jobId", a."resumeVersionId", a.status, a."submittedAt", j.title, j."companyName"
       FROM "Application" a JOIN "Job" j ON j.id = a."jobId" WHERE a."candidateId" = $1 ORDER BY a."submittedAt" DESC, a.id`,
      [candidateId]
    )).rows;
  }

  async listForJob(jobId: string, ownerId: string) {
    const result = await this.db.query<{
      id: string; jobId: string; candidateId: string; resumeId: string; resumeVersionId: string;
      originalName: string; status: ApplicationStatus; submittedAt: Date; fullName: string; location: string;
    }>(
      `SELECT a.id, a."jobId", a."candidateId", r.id AS "resumeId", a."resumeVersionId", v."originalName",
       a.status, a."submittedAt", u."fullName", p.location
       FROM "Application" a JOIN "Job" j ON j.id = a."jobId"
       JOIN "User" u ON u.id = a."candidateId" JOIN "ResumeVersion" v ON v.id = a."resumeVersionId"
       JOIN "Resume" r ON r.id = v."resumeId" LEFT JOIN "Profile" p ON p."userId" = u.id
       WHERE a."jobId" = $1 AND j."ownerId" = $2 ORDER BY a."submittedAt" DESC, a.id`,
      [jobId, ownerId]
    );
    return Promise.all(result.rows.map(async row => ({
      id: row.id,
      jobId: row.jobId,
      candidate: { fullName: row.fullName, location: row.location },
      resume: { id: row.resumeId, versionId: row.resumeVersionId, originalName: row.originalName },
      status: row.status,
      submittedAt: row.submittedAt.toISOString(),
      history: await this.history(row.id)
    })));
  }

  async findForCandidate(id: string, candidateId: string) {
    const result = await this.applicationDetails(`a.id = $1 AND a."candidateId" = $2`, [id, candidateId]);
    return result;
  }

  async findForRecruiter(id: string, recruiterId: string) {
    return this.applicationDetails(`a.id = $1 AND j."ownerId" = $2`, [id, recruiterId]);
  }

  async candidateForResume(recruiterId: string, resumeId: string, versionId: string): Promise<string | undefined> {
    const result = await this.db.query<{ candidateId: string }>(
      `SELECT a."candidateId" FROM "Application" a
       JOIN "Job" j ON j.id = a."jobId"
       JOIN "ResumeVersion" v ON v.id = a."resumeVersionId"
       WHERE j."ownerId" = $1 AND v."resumeId" = $2 AND v.id = $3`,
      [recruiterId, resumeId, versionId]
    );
    return result.rows[0]?.candidateId;
  }

  async isResumeReferenced(resumeId: string): Promise<boolean> {
    const result = await this.db.query(`SELECT 1 FROM "Application" a JOIN "ResumeVersion" v ON v.id = a."resumeVersionId" WHERE v."resumeId" = $1 LIMIT 1`, [resumeId]);
    return Boolean(result.rowCount);
  }

  async updateStatus(id: string, recruiterId: string, status: ApplicationStatus) {
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");
      const updated = await client.query<{ id: string }>(
        `UPDATE "Application" a SET status = $3::"ApplicationStatus", "updatedAt" = NOW()
         FROM "Job" j WHERE a.id = $1 AND a."jobId" = j.id AND j."ownerId" = $2 RETURNING a.id`,
        [id, recruiterId, status]
      );
      if (!updated.rowCount) {
        await client.query("ROLLBACK");
        return null;
      }
      await client.query(
        `INSERT INTO "ApplicationStatusEvent" (id, "applicationId", status, "changedAt", "changedById")
         VALUES (gen_random_uuid(), $1, $2::"ApplicationStatus", NOW(), $3)`,
        [id, status, recruiterId]
      );
      await client.query("COMMIT");
      return this.applicationDetails(`a.id = $1 AND j."ownerId" = $2`, [id, recruiterId]);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async listForCandidateDetails(candidateId: string) {
    const result = await this.db.query<{ id: string; jobId: string }>(
      `SELECT id, "jobId" FROM "Application" WHERE "candidateId" = $1 ORDER BY "submittedAt" DESC, id`,
      [candidateId]
    );
    const applications = await Promise.all(result.rows.map(row => this.applicationDetails(`a.id = $1 AND a."candidateId" = $2`, [row.id, candidateId])));
    return applications.filter((application): application is NonNullable<typeof application> => application !== null);
  }

  private async applicationDetails(condition: string, values: unknown[]) {
    const result = await this.db.query<{
      id: string; jobId: string; candidateId: string; resumeId: string; resumeVersionId: string;
      originalName: string; status: ApplicationStatus; submittedAt: Date; fullName: string;
      location: string | null; coverLetter: string | null;
    }>(
      `SELECT a.id, a."jobId", a."candidateId", r.id AS "resumeId", a."resumeVersionId", v."originalName",
       a.status, a."submittedAt", a."coverLetter", u."fullName", p.location
       FROM "Application" a JOIN "Job" j ON j.id = a."jobId"
       JOIN "User" u ON u.id = a."candidateId" JOIN "ResumeVersion" v ON v.id = a."resumeVersionId"
       JOIN "Resume" r ON r.id = v."resumeId" LEFT JOIN "Profile" p ON p."userId" = u.id
       WHERE ${condition}`,
      values
    );
    const row = result.rows[0];
    if (!row) return null;
    return {
      id: row.id,
      jobId: row.jobId,
      candidate: { fullName: row.fullName, location: row.location ?? "" },
      resume: { id: row.resumeId, versionId: row.resumeVersionId, originalName: row.originalName },
      ...(row.coverLetter ? { coverLetter: row.coverLetter } : {}),
      status: row.status,
      submittedAt: row.submittedAt.toISOString(),
      history: await this.history(row.id)
    };
  }

  private async history(applicationId: string) {
    const result = await this.db.query<{ status: ApplicationStatus; changedAt: Date; changedById: string | null }>(
      `SELECT status, "changedAt", "changedById" FROM "ApplicationStatusEvent"
       WHERE "applicationId" = $1 ORDER BY "changedAt", id`,
      [applicationId]
    );
    return result.rows.map(row => ({
      status: row.status,
      changedAt: row.changedAt.toISOString(),
      changedBy: row.changedById ?? ""
    }));
  }
}
