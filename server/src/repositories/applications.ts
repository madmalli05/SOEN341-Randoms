import type { Database } from "../database.js";
import { localDate } from "./jobs.js";
import { notifyApplicationReceived } from "./notifications.js";

export const APPLICATION_STATUSES = ["Applied", "Under Review", "Interview", "Offered", "Rejected"] as const;
export type ApplicationStatus = typeof APPLICATION_STATUSES[number];

export class ApplicationRepository {
  constructor(private readonly db: Database) {}

  /** `today` is the Montreal calendar date used for the deadline check (defaults to the real current date). */
  async submit(input: { candidateId: string; jobId: string; resumeVersionId: string; coverLetter?: string; today?: string }) {
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");
      const eligible = await client.query(
        `SELECT 1 FROM "Job" j JOIN "ResumeVersion" v ON v.id = $3 JOIN "Resume" r ON r.id = v."resumeId"
         WHERE j.id = $2 AND j.status = 'active' AND r."ownerId" = $1 AND r."deletedAt" IS NULL
           AND (j.deadline IS NULL OR j.deadline >= $4::date)`,
        [input.candidateId, input.jobId, input.resumeVersionId, input.today ?? localDate(new Date())]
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
      // #93: tell the posting's recruiter in the same transaction, so the notice exists exactly when the application does.
      await notifyApplicationReceived(client, application.rows[0].id);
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
