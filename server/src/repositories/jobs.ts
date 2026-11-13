import type { Database } from "../database.js";

/** Deadlines are calendar dates in Montreal time: a posting accepts applications through the end of that day. */
export const DEADLINE_TIME_ZONE = "America/Toronto";

/** Today's calendar date (YYYY-MM-DD) in the deadline time zone. */
export const localDate = (now: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: DEADLINE_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

export type JobRecord = {
  id: string; title: string; companyName: string; location: string; category: string;
  description: string; workplaceType?: string; status: "active" | "closed"; createdAt: string; updatedAt: string;
  /** Last day to apply (YYYY-MM-DD, Montreal time). Absent on postings created before Sprint 3. */
  deadline?: string;
  /** True only when the posting is active and its deadline (if any) has not passed. */
  acceptingApplications: boolean;
};
export type OwnedJobRecord = JobRecord & { ownerId: string };
export type JobInput = Pick<JobRecord, "title" | "companyName" | "location" | "category" | "description" | "workplaceType"> & { deadline?: string };
export type JobUpdate = Partial<Omit<JobInput, "companyName"> & Pick<JobRecord, "status">>;
type JobRow = Omit<JobRecord, "deadline"> & { deadline: string | null };
type OwnedJobRow = JobRow & { ownerId: string };

const publicJob = ({ deadline, ...job }: JobRow): JobRecord => ({
  ...job,
  ...(job.workplaceType ? { workplaceType: job.workplaceType } : {}),
  ...(deadline ? { deadline } : {})
});

// $1 is always the caller's "today" (YYYY-MM-DD, Montreal). Dates and timestamps are formatted in SQL so the
// pg driver never reinterprets them in the Node process's local time zone (timestamp(3) columns hold UTC).
const UTC_ISO = (column: string) => `to_char(${column}, 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"')`;
const OPEN = `(status = 'active' AND (deadline IS NULL OR deadline >= $1::date))`;
const COLUMNS = `id, title, "companyName", location, category, description, "workplaceType", status,
  to_char(deadline, 'YYYY-MM-DD') AS deadline, ${OPEN} AS "acceptingApplications",
  ${UTC_ISO(`"createdAt"`)} AS "createdAt", ${UTC_ISO(`"updatedAt"`)} AS "updatedAt"`;

export class JobRepository {
  constructor(private readonly db: Database, private readonly now: () => Date = () => new Date()) {}

  /** The repository clock (injectable in tests); shared by features that depend on "now", such as reminders. */
  clock() {
    return this.now();
  }

  /** Today's date in the deadline time zone, from the repository clock (injectable in tests). */
  today() {
    return localDate(this.now());
  }

  async listActive(input: { keyword?: string; location?: string; category?: string; page: number; limit: number }) {
    const values: unknown[] = [this.today()];
    const conditions = [OPEN];
    const add = (sql: string, value: string) => { values.push(value); conditions.push(sql.replace("?", `$${values.length}`)); };
    if (input.keyword) {
      const value = `%${input.keyword}%`; const index = values.length + 1;
      values.push(value, value, value);
      conditions.push(`(title ILIKE $${index} OR "companyName" ILIKE $${index + 1} OR description ILIKE $${index + 2})`);
    }
    if (input.location) add(`location ILIKE ?`, `%${input.location}%`);
    if (input.category) add(`category ILIKE ?`, `%${input.category}%`);
    const where = conditions.join(" AND ");
    const count = await this.db.query<{ total: string }>(`SELECT COUNT(*) AS total FROM "Job" WHERE ${where}`, values);
    values.push(input.limit, (input.page - 1) * input.limit);
    const rows = await this.db.query<JobRow>(
      `SELECT ${COLUMNS} FROM "Job" WHERE ${where} ORDER BY "createdAt" DESC, id ASC LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values
    );
    const total = Number(count.rows[0].total);
    return { jobs: rows.rows.map(publicJob), pagination: { page: input.page, limit: input.limit, total, totalPages: Math.ceil(total / input.limit) } };
  }

  /** A posting that is public and accepting applications (active and not past its deadline). */
  async findActive(id: string): Promise<JobRecord | null> {
    const result = await this.db.query<JobRow>(`SELECT ${COLUMNS} FROM "Job" WHERE id = $2 AND ${OPEN}`, [this.today(), id]);
    return result.rows[0] ? publicJob(result.rows[0]) : null;
  }

  async listForOwner(ownerId: string): Promise<OwnedJobRecord[]> {
    const result = await this.db.query<OwnedJobRow>(
      `SELECT "ownerId", ${COLUMNS} FROM "Job" WHERE "ownerId" = $2 ORDER BY "createdAt" DESC, id ASC`,
      [this.today(), ownerId]
    );
    return result.rows.map(row => ({ ...publicJob(row), ownerId: row.ownerId }));
  }

  async findOwned(ownerId: string, id: string): Promise<OwnedJobRecord | null> {
    const result = await this.db.query<OwnedJobRow>(
      `SELECT "ownerId", ${COLUMNS} FROM "Job" WHERE "ownerId" = $2 AND id = $3`,
      [this.today(), ownerId, id]
    );
    const row = result.rows[0];
    return row ? { ...publicJob(row), ownerId: row.ownerId } : null;
  }

  async create(ownerId: string, fields: JobInput): Promise<OwnedJobRecord> {
    const result = await this.db.query<OwnedJobRow>(
      `INSERT INTO "Job" (id, "ownerId", title, "companyName", location, category, description, "workplaceType", deadline, status, "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), $2, $3, $4, $5, $6, $7, $8, $9::date, 'active', NOW(), NOW())
       RETURNING "ownerId", ${COLUMNS}`,
      [this.today(), ownerId, fields.title, fields.companyName, fields.location, fields.category, fields.description, fields.workplaceType ?? null, fields.deadline ?? null]
    );
    const row = result.rows[0];
    return { ...publicJob(row), ownerId: row.ownerId };
  }

  async updateOwned(ownerId: string, id: string, fields: JobUpdate): Promise<OwnedJobRecord | null> {
    const columns: Array<[keyof JobUpdate, string, string]> = [
      ["title", "title", ""],
      ["description", "description", ""],
      ["location", "location", ""],
      ["category", "category", ""],
      ["workplaceType", `"workplaceType"`, ""],
      ["deadline", "deadline", "::date"],
      ["status", "status", `::"JobStatus"`]
    ];
    const entries = columns.filter(([key]) => fields[key] !== undefined);
    if (!entries.length) return null;
    const values: unknown[] = [this.today(), ownerId, id];
    const updates = entries.map(([key, column, cast]) => {
      values.push(fields[key]);
      return `${column} = $${values.length}${cast}`;
    });
    updates.push(`"updatedAt" = NOW()`);
    const result = await this.db.query<OwnedJobRow>(
      `UPDATE "Job" SET ${updates.join(", ")} WHERE "ownerId" = $2 AND id = $3 RETURNING "ownerId", ${COLUMNS}`,
      values
    );
    const row = result.rows[0];
    return row ? { ...publicJob(row), ownerId: row.ownerId } : null;
  }

  async deleteOwned(ownerId: string, id: string): Promise<boolean> {
    const result = await this.db.query(`DELETE FROM "Job" WHERE "ownerId" = $1 AND id = $2`, [ownerId, id]);
    return Boolean(result.rowCount);
  }
}
