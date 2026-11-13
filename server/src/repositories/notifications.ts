import type { Database } from "../database.js";

/**
 * Sprint 3 #93: in-app notifications.
 *
 * Every notification is tied to one domain event through `eventKey`, which is unique per recipient, so
 * delivering the same event twice (a retry, a double click, two evaluations) never creates a duplicate.
 * Event notifications are written in the same transaction as the change that caused them.
 */
export type NotificationType = "application_received" | "status_changed" | "interview_invited" | "deadline_reminder";

export type NotificationRecord = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  applicationId?: string;
  jobId?: string;
  createdAt: string;
  read: boolean;
};

export type NotificationPreferences = { deadlineReminders: boolean };

/** Anything with pg's `query`, so callers can pass a pool or a client inside an open transaction. */
type Executor = Pick<Database, "query">;

/** Days before the deadline (inclusive, Montreal calendar) when a reminder becomes due: the day before and the day itself. */
export const REMINDER_WINDOW_DAYS = 1;
export const NOTIFICATION_PAGE_SIZE = 50;

const iso = (value: Date | string) => new Date(value).toISOString();

/** New application on a recruiter's own posting. */
export const notifyApplicationReceived = (executor: Executor, applicationId: string) => executor.query(
  `INSERT INTO "Notification" ("recipientId", type, "eventKey", title, body, "applicationId", "jobId")
   SELECT j."ownerId", 'application_received', 'application-received:' || a.id, 'New application',
     COALESCE(p."fullName", u."fullName") || ' applied to ' || j.title || '.', a.id, j.id
   FROM "Application" a JOIN "Job" j ON j.id = a."jobId" JOIN "User" u ON u.id = a."candidateId"
   LEFT JOIN "Profile" p ON p."userId" = u.id
   WHERE a.id = $1
   ON CONFLICT ("recipientId", "eventKey") DO NOTHING`,
  [applicationId]
);

/** Status change by the recruiter, keyed by the status-history row; Interview becomes an interview invitation. */
export const notifyStatusChanged = (executor: Executor, statusEventId: string) => executor.query(
  `INSERT INTO "Notification" ("recipientId", type, "eventKey", title, body, "applicationId", "jobId")
   SELECT a."candidateId",
     CASE WHEN e.status = 'Interview' THEN 'interview_invited' ELSE 'status_changed' END,
     'status-event:' || e.id,
     CASE WHEN e.status = 'Interview' THEN 'Interview invitation' ELSE 'Application status updated' END,
     CASE WHEN e.status = 'Interview'
       THEN j."companyName" || ' would like to interview you for ' || j.title || '. Check your email or the posting for next steps.'
       ELSE 'Your application for ' || j.title || ' at ' || j."companyName" || ' is now ' || e.status::text || '.' END,
     a.id, j.id
   FROM "ApplicationStatusEvent" e JOIN "Application" a ON a.id = e."applicationId" JOIN "Job" j ON j.id = a."jobId"
   WHERE e.id = $1
   ON CONFLICT ("recipientId", "eventKey") DO NOTHING`,
  [statusEventId]
);

type Row = {
  id: string; type: NotificationType; title: string; body: string;
  applicationId: string | null; jobId: string | null; createdAt: string; read: boolean;
};
const toRecord = (row: Row): NotificationRecord => ({
  id: row.id,
  type: row.type,
  title: row.title,
  body: row.body,
  ...(row.applicationId ? { applicationId: row.applicationId } : {}),
  ...(row.jobId ? { jobId: row.jobId } : {}),
  createdAt: iso(row.createdAt),
  read: row.read
});

// Visible = the recipient's own, not dismissed, not expired at $2 (now). A deadline reminder also stays visible
// only while reminders are enabled, the seeker still opts in, the posting is active and they have not applied.
const VISIBLE = `n."recipientId" = $1 AND n."dismissedAt" IS NULL
  AND (n."expiresAt" IS NULL OR n."expiresAt" > ($2::timestamptz AT TIME ZONE 'UTC'))
  AND (n.type <> 'deadline_reminder' OR (
    COALESCE(pref."deadlineReminders", true)
    AND EXISTS (SELECT 1 FROM "JobReminder" r JOIN "Job" j ON j.id = r."jobId"
      WHERE r."userId" = n."recipientId" AND r."jobId" = n."jobId" AND j.status = 'active'
        -- only the reminder for the posting's current deadline (a changed deadline gets a new reminder)
        AND n."eventKey" = 'deadline:' || j.id || ':' || to_char(j.deadline, 'YYYY-MM-DD'))
    AND NOT EXISTS (SELECT 1 FROM "Application" a WHERE a."jobId" = n."jobId" AND a."candidateId" = n."recipientId")))`;
const FROM = `"Notification" n LEFT JOIN "NotificationPreference" pref ON pref."userId" = n."recipientId"`;

export class NotificationRepository {
  constructor(private readonly db: Database) {}

  async preferences(userId: string): Promise<NotificationPreferences> {
    const result = await this.db.query<NotificationPreferences>(
      `SELECT "deadlineReminders" FROM "NotificationPreference" WHERE "userId" = $1`, [userId]
    );
    return { deadlineReminders: result.rows[0]?.deadlineReminders ?? true };
  }

  async updatePreferences(userId: string, preferences: NotificationPreferences): Promise<NotificationPreferences> {
    await this.db.query(
      `INSERT INTO "NotificationPreference" ("userId", "deadlineReminders", "updatedAt") VALUES ($1, $2, NOW())
       ON CONFLICT ("userId") DO UPDATE SET "deadlineReminders" = EXCLUDED."deadlineReminders", "updatedAt" = NOW()`,
      [userId, preferences.deadlineReminders]
    );
    return this.preferences(userId);
  }

  /**
   * Creates due deadline reminders for this job seeker. Runs on demand (each time notifications are read),
   * which keeps it deterministic without a background scheduler. A reminder is due when:
   * the seeker opted in for that posting, reminders are enabled, the posting still accepts applications,
   * the seeker has not applied yet, and today (Montreal) is the deadline or the day before.
   * The reminder expires at the end of the deadline day, Montreal time.
   */
  async evaluateDeadlineReminders(userId: string, today: string) {
    return this.db.query(
      `INSERT INTO "Notification" ("recipientId", type, "eventKey", title, body, "jobId", "expiresAt")
       SELECT r."userId", 'deadline_reminder', 'deadline:' || j.id || ':' || to_char(j.deadline, 'YYYY-MM-DD'),
         CASE WHEN j.deadline = $2::date THEN 'Applications close today' ELSE 'Application deadline tomorrow' END,
         j.title || ' at ' || j."companyName" || ' accepts applications until the end of ' || to_char(j.deadline, 'FMMonth FMDD, YYYY') || ' (Montreal time).',
         j.id,
         (((j.deadline + 1)::timestamp AT TIME ZONE 'America/Toronto') AT TIME ZONE 'UTC')
       FROM "JobReminder" r
       JOIN "Job" j ON j.id = r."jobId"
       LEFT JOIN "NotificationPreference" pref ON pref."userId" = r."userId"
       WHERE r."userId" = $1
         AND COALESCE(pref."deadlineReminders", true)
         AND j.status = 'active' AND j.deadline IS NOT NULL
         AND j.deadline BETWEEN $2::date AND $2::date + $3::int
         AND NOT EXISTS (SELECT 1 FROM "Application" a WHERE a."jobId" = j.id AND a."candidateId" = r."userId")
       ON CONFLICT ("recipientId", "eventKey") DO NOTHING`,
      [userId, today, REMINDER_WINDOW_DAYS]
    );
  }

  /** `today` (Montreal date) picks the reminder title, so it reads "today" on the deadline day. */
  async list(userId: string, now: Date, today: string, options: { unreadOnly?: boolean } = {}) {
    const unread = options.unreadOnly ? `AND n."readAt" IS NULL` : "";
    const [rows, count] = await Promise.all([
      this.db.query<Row>(
        `SELECT n.id, n.type,
           CASE WHEN n.type <> 'deadline_reminder' THEN n.title
             WHEN rj.deadline = $3::date THEN 'Applications close today' ELSE 'Application deadline tomorrow' END AS title,
           n.body, n."applicationId", n."jobId", n."readAt" IS NOT NULL AS read,
           to_char(n."createdAt", 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') AS "createdAt"
         FROM ${FROM} LEFT JOIN "Job" rj ON rj.id = n."jobId"
         WHERE ${VISIBLE} ${unread} ORDER BY n."createdAt" DESC, n.id LIMIT ${NOTIFICATION_PAGE_SIZE}`,
        [userId, now, today]
      ),
      this.unreadCount(userId, now)
    ]);
    return { notifications: rows.rows.map(toRecord), unreadCount: count };
  }

  async unreadCount(userId: string, now: Date) {
    const result = await this.db.query<{ count: number }>(
      `SELECT COUNT(*)::int AS count FROM ${FROM} WHERE ${VISIBLE} AND n."readAt" IS NULL`, [userId, now]
    );
    return result.rows[0].count;
  }

  /** Marks one of the recipient's own notifications read or unread; false when it is not theirs or not visible. */
  async setRead(userId: string, id: string, read: boolean) {
    const result = await this.db.query(
      `UPDATE "Notification" SET "readAt" = CASE WHEN $3 THEN COALESCE("readAt", NOW()) ELSE NULL END
       WHERE id = $2 AND "recipientId" = $1 AND "dismissedAt" IS NULL`,
      [userId, id, read]
    );
    return Boolean(result.rowCount);
  }

  async markAllRead(userId: string) {
    await this.db.query(`UPDATE "Notification" SET "readAt" = NOW() WHERE "recipientId" = $1 AND "readAt" IS NULL AND "dismissedAt" IS NULL`, [userId]);
  }

  /** Dismissal is permanent for that event: the unique event key stops it from being created again. */
  async dismiss(userId: string, id: string) {
    const result = await this.db.query(
      `UPDATE "Notification" SET "dismissedAt" = NOW(), "readAt" = COALESCE("readAt", NOW())
       WHERE id = $2 AND "recipientId" = $1 AND "dismissedAt" IS NULL`,
      [userId, id]
    );
    return Boolean(result.rowCount);
  }

  async setReminder(userId: string, jobId: string, enabled: boolean) {
    if (enabled) {
      await this.db.query(`INSERT INTO "JobReminder" ("userId", "jobId") VALUES ($1, $2) ON CONFLICT DO NOTHING`, [userId, jobId]);
    } else {
      await this.db.query(`DELETE FROM "JobReminder" WHERE "userId" = $1 AND "jobId" = $2`, [userId, jobId]);
    }
  }

  async hasReminder(userId: string, jobId: string) {
    const result = await this.db.query(`SELECT 1 FROM "JobReminder" WHERE "userId" = $1 AND "jobId" = $2`, [userId, jobId]);
    return Boolean(result.rowCount);
  }
}
