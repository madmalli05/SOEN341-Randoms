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
      if (!eligible.rowCount) {
        await client.query("ROLLBACK");
        return null;
      }
      const duplicate = await client.query(
        `SELECT 1 FROM "Application" WHERE "candidateId" = $1 AND "jobId" = $2`,
        [input.candidateId, input.jobId]
      );
      if (duplicate.rowCount) {
        await client.query("ROLLBACK");
        return null;
      }
      const application = await client.query<{ id: string; status: ApplicationStatus; submittedAt: Date }>(
        `INSERT INTO "Application" (id, "candidateId", "jobId", "resumeVersionId", "coverLetter", status, "submittedAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, $3, $4, 'Applied', NOW(), NOW())
         RETURNING id, status, "submittedAt"`,
        [input.candidateId, input.jobId, input.resumeVersionId, input.coverLetter ?? null]
      );
      await client.query(
        `INSERT INTO "ApplicationStatusEvent" (id, "applicationId", status, "changedAt", "changedById")
         VALUES (gen_random_uuid(), $1, 'Applied', NOW(), $2)`,
        [application.rows[0].id, input.candidateId]
      );
      await client.query("COMMIT");
      return { ...application.rows[0], submittedAt: application.rows[0].submittedAt.toISOString() };
    } catch (error) {
      await client.query("ROLLBACK");
      if ((error as { code?: string }).code === "23505") return null;
      throw error;
    } finally {
      client.release();
    }
  }
}
