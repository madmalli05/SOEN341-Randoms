import type { Database } from "../database.js";
import { APPLICATION_STATUSES, type ApplicationStatus } from "./applications.js";

/** #42 read/status queries on top of the shared Application tables.
 * Submission itself uses ApplicationRepository.submit (shared foundation).
 */
export type ApplicationDetail = {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  candidateId: string;
  candidateName: string;
  resume: { resumeId: string; versionId: string; originalName: string; mimeType: string; size: number; uploadedAt: string };
  coverLetter?: string;
  status: ApplicationStatus;
  submittedAt: string;
  history: Array<{ status: ApplicationStatus; changedAt: string; changedBy: string | null }>;
};

type DetailRow = {
  id: string; jobId: string; jobTitle: string; companyName: string; jobOwnerId: string;
  candidateId: string; candidateName: string; candidateLocation: string | null;
  coverLetter: string | null; status: ApplicationStatus; submittedAt: Date;
  resumeId: string; versionId: string; originalName: string; mimeType: string; size: number; uploadedAt: Date;
  history: Array<{ status: ApplicationStatus; changedAt: string; changedBy: string | null }>;
};

export type StatusUpdateResult =
  | { ok: true; application: ApplicationDetail }
  | { ok: false; reason: "not_found" | "forbidden" | "same_status" };

const iso = (value: Date | string) => new Date(value).toISOString();

const toDetail = (row: DetailRow): ApplicationDetail => ({
  id: row.id,
  jobId: row.jobId,
  jobTitle: row.jobTitle,
  companyName: row.companyName,
  candidateId: row.candidateId,
  candidateName: row.candidateName,
  resume: {
    resumeId: row.resumeId, versionId: row.versionId, originalName: row.originalName,
    mimeType: row.mimeType, size: row.size, uploadedAt: iso(row.uploadedAt)
  },
  ...(row.coverLetter ? { coverLetter: row.coverLetter } : {}),
  status: row.status,
  submittedAt: iso(row.submittedAt),
  history: row.history.map((entry) => ({ status: entry.status, changedAt: iso(entry.changedAt), changedBy: entry.changedBy }))
});

// Joins ResumeVersion directly (not through the live Resume), so the submitted
// version stays visible after the candidate replaces or removes the resume.
const detailQuery = (where: string) => `
  SELECT a.id, a."jobId", j.title AS "jobTitle", j."companyName", j."ownerId" AS "jobOwnerId",
    a."candidateId", COALESCE(p."fullName", u."fullName") AS "candidateName", p.location AS "candidateLocation",
    a."coverLetter", a.status, a."submittedAt",
    v."resumeId", v.id AS "versionId", v."originalName", v."mimeType", v.size, v."createdAt" AS "uploadedAt",
    COALESCE((SELECT json_agg(json_build_object('status', e.status, 'changedAt', e."changedAt", 'changedBy', e."changedById")
      ORDER BY e."changedAt", e.id) FROM "ApplicationStatusEvent" e WHERE e."applicationId" = a.id), '[]') AS history
  FROM "Application" a
  JOIN "Job" j ON j.id = a."jobId"
  JOIN "User" u ON u.id = a."candidateId"
  LEFT JOIN "Profile" p ON p."userId" = u.id
  JOIN "ResumeVersion" v ON v.id = a."resumeVersionId"
  WHERE ${where}
  ORDER BY a."submittedAt" DESC, a.id`;

export class ApplicationTracking {
  constructor(private readonly db: Database) {}

  async listForCandidate(candidateId: string) {
    return (await this.db.query<DetailRow>(detailQuery(`a."candidateId" = $1`), [candidateId])).rows.map(toDetail);
  }

  async listForJob(jobId: string, recruiterId: string) {
    const rows = (await this.db.query<DetailRow>(
      detailQuery(`a."jobId" = $1 AND j."ownerId" = $2`),
      [jobId, recruiterId]
    )).rows;
    return rows.map(row => ({
      id: row.id,
      candidate: {
        fullName: row.candidateName,
        ...(row.candidateLocation ? { location: row.candidateLocation } : {})
      },
      resume: { id: row.resumeId, versionId: row.versionId, originalName: row.originalName },
      status: row.status,
      submittedAt: iso(row.submittedAt),
      history: row.history.map(entry => ({ status: entry.status, changedAt: iso(entry.changedAt), changedBy: entry.changedBy }))
    }));
  }

  async findExisting(candidateId: string, jobId: string) {
    const result = await this.db.query<{ id: string }>(`SELECT id FROM "Application" WHERE "candidateId" = $1 AND "jobId" = $2`, [candidateId, jobId]);
    return result.rows[0]?.id;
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

  /** Candidate owner, or the recruiter who owns the job posting. */
  async findForViewer(id: string, viewerId: string) {
    const row = (await this.db.query<DetailRow>(detailQuery(`a.id = $1`), [id])).rows[0];
    if (!row || (row.candidateId !== viewerId && row.jobOwnerId !== viewerId)) return undefined;
    return toDetail(row);
  }

  /** Recruiter-authorized status update. #43's dashboard can call this directly. */
  async updateStatus(id: string, recruiterId: string, status: ApplicationStatus): Promise<StatusUpdateResult> {
    if (!APPLICATION_STATUSES.includes(status)) return { ok: false, reason: "not_found" };
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");
      const current = await client.query<{ candidateId: string; ownerId: string; status: ApplicationStatus }>(
        `SELECT a."candidateId", j."ownerId", a.status FROM "Application" a JOIN "Job" j ON j.id = a."jobId"
         WHERE a.id = $1 FOR UPDATE OF a`, [id]
      );
      const row = current.rows[0];
      if (!row || row.ownerId !== recruiterId) {
        await client.query("ROLLBACK");
        // The candidate may know the application exists; anyone else gets a 404.
        return { ok: false, reason: row?.candidateId === recruiterId ? "forbidden" : "not_found" };
      }
      if (row.status === status) { await client.query("ROLLBACK"); return { ok: false, reason: "same_status" }; }
      await client.query(`UPDATE "Application" SET status = $2, "updatedAt" = NOW() WHERE id = $1`, [id, status]);
      await client.query(
        `INSERT INTO "ApplicationStatusEvent" (id, "applicationId", status, "changedAt", "changedById") VALUES (gen_random_uuid(), $1, $2, NOW(), $3)`,
        [id, status, recruiterId]
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally { client.release(); }
    return { ok: true, application: (await this.findForViewer(id, recruiterId))! };
  }
}
