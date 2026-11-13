import type { Database } from "../database.js";
import { APPLICATION_STATUSES, type ApplicationStatus } from "./applications.js";

export type AnalyticsRange = "30d" | "90d" | "365d" | "all";
export type AnalyticsHistory = {
  id: string; jobId: string; jobTitle: string; companyName: string;
  submittedAt: string; status: ApplicationStatus;
  history: Array<{ status: ApplicationStatus; changedAt: string }>;
};
export type AnalyticsResponse = {
  range: AnalyticsRange; status: ApplicationStatus | null; timezone: "UTC";
  bucket: "day" | "month"; from: string | null; asOf: string;
  total: number; counts: Record<ApplicationStatus, number>;
  timeline: Array<{ date: string; count: number }>;
  history: { page: number; pageSize: number; totalPages: number; applications: AnalyticsHistory[] };
};
const PAGE_SIZE = 20;

export class ApplicationAnalytics {
  constructor(private readonly db: Database) {}

  async get(candidateId: string, input: { range: AnalyticsRange; status?: ApplicationStatus; page: number }, now = new Date()): Promise<AnalyticsResponse> {
    const bucket = input.range === "30d" || input.range === "90d" ? "day" : "month";
    const from = input.range === "all" ? null : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (Number(input.range.slice(0, -1)) - 1)));
    // One SQL statement/snapshot keeps history, totals and buckets consistent during status updates.
    const result = await this.db.query<{
      total: number; counts: Record<ApplicationStatus, number>; timeline: Array<{ date: string; count: number }>;
      applications: AnalyticsHistory[];
    }>(`
      WITH filtered AS MATERIALIZED (
        SELECT a.id, a."jobId", a."submittedAt", a.status
        FROM "Application" a
        WHERE a."candidateId" = $1 AND ($2::timestamptz IS NULL OR a."submittedAt" >= ($2::timestamptz AT TIME ZONE 'UTC'))
          AND a."submittedAt" <= ($3::timestamptz AT TIME ZONE 'UTC') AND ($4::text IS NULL OR a.status::text = $4)
      ), paged AS (
        SELECT * FROM filtered ORDER BY "submittedAt" DESC, id ASC LIMIT $5 OFFSET $6
      )
      SELECT (SELECT COUNT(*)::int FROM filtered) AS total,
        (SELECT jsonb_object_agg(s, (SELECT COUNT(*)::int FROM filtered WHERE status::text = s))
          FROM unnest($7::text[]) s) AS counts,
        COALESCE((SELECT jsonb_agg(t ORDER BY t.date) FROM (
          SELECT to_char(date_trunc($8, "submittedAt"), 'YYYY-MM-DD') AS date,
            COUNT(*)::int AS count FROM filtered GROUP BY 1
        ) t), '[]') AS timeline,
        COALESCE((SELECT jsonb_agg(h ORDER BY h."submittedAt" DESC, h.id) FROM (
          SELECT p.id, p."jobId", j.title AS "jobTitle", j."companyName", p.status,
            to_char(p."submittedAt", 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "submittedAt",
            COALESCE((SELECT jsonb_agg(jsonb_build_object('status', e.status,
              'changedAt', to_char(e."changedAt", 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'))
              ORDER BY e."changedAt", e.id) FROM "ApplicationStatusEvent" e WHERE e."applicationId" = p.id), '[]') AS history
          FROM paged p JOIN "Job" j ON j.id = p."jobId"
        ) h), '[]') AS applications
    `, [candidateId, from, now, input.status ?? null, PAGE_SIZE, (input.page - 1) * PAGE_SIZE, [...APPLICATION_STATUSES], bucket]);
    const row = result.rows[0];
    const countsByDate = new Map(row.timeline.map(point => [point.date, point.count]));
    const cursor = from ? new Date(from) : new Date(row.timeline[0]?.date ?? now.toISOString().slice(0, 10));
    if (bucket === "month") cursor.setUTCDate(1);
    const timeline: AnalyticsResponse["timeline"] = [];
    while (cursor <= now) {
      const date = cursor.toISOString().slice(0, 10);
      timeline.push({ date, count: countsByDate.get(date) ?? 0 });
      if (bucket === "day") cursor.setUTCDate(cursor.getUTCDate() + 1);
      else cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }
    return {
      range: input.range, status: input.status ?? null, timezone: "UTC", bucket,
      from: from?.toISOString() ?? null, asOf: now.toISOString(), total: row.total,
      counts: row.counts, timeline,
      history: { page: input.page, pageSize: PAGE_SIZE, totalPages: Math.ceil(row.total / PAGE_SIZE), applications: row.applications }
    };
  }
}
