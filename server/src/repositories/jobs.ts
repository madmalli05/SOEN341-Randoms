import type { Database } from "../database.js";

export type JobRecord = {
  id: string; title: string; companyName: string; location: string; category: string;
  description: string; workplaceType?: string; status: "active" | "closed"; createdAt: string; updatedAt: string;
};
export type OwnedJobRecord = JobRecord & { ownerId: string };
export type JobInput = Pick<JobRecord, "title" | "companyName" | "location" | "category" | "description" | "workplaceType">;
export type JobUpdate = Partial<Omit<JobInput, "companyName"> & Pick<JobRecord, "status">>;
type JobRow = Omit<JobRecord, "createdAt" | "updatedAt"> & { createdAt: Date; updatedAt: Date };
type OwnedJobRow = JobRow & { ownerId: string };
const publicJob = (job: JobRow): JobRecord => ({
  ...job, createdAt: job.createdAt.toISOString(), updatedAt: job.updatedAt.toISOString(),
  ...(job.workplaceType ? { workplaceType: job.workplaceType } : {})
});

export class JobRepository {
  constructor(private readonly db: Database) {}

  async listActive(input: { keyword?: string; location?: string; category?: string; page: number; limit: number }) {
    const conditions = [`status = 'active'`]; const values: unknown[] = [];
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
      `SELECT id, title, "companyName", location, category, description, "workplaceType", status, "createdAt", "updatedAt"
       FROM "Job" WHERE ${where} ORDER BY "createdAt" DESC, id ASC LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values
    );
    const total = Number(count.rows[0].total);
    return { jobs: rows.rows.map(publicJob), pagination: { page: input.page, limit: input.limit, total, totalPages: Math.ceil(total / input.limit) } };
  }

  async findActive(id: string): Promise<JobRecord | null> {
    const result = await this.db.query<JobRow>(
      `SELECT id, title, "companyName", location, category, description, "workplaceType", status, "createdAt", "updatedAt"
       FROM "Job" WHERE id = $1 AND status = 'active'`, [id]
    );
    return result.rows[0] ? publicJob(result.rows[0]) : null;
  }

  async listForOwner(ownerId: string): Promise<OwnedJobRecord[]> {
    const result = await this.db.query<OwnedJobRow>(
      `SELECT id, "ownerId", title, "companyName", location, category, description, "workplaceType", status, "createdAt", "updatedAt"
       FROM "Job" WHERE "ownerId" = $1 ORDER BY "createdAt" DESC, id ASC`,
      [ownerId]
    );
    return result.rows.map(row => ({ ...publicJob(row), ownerId: row.ownerId }));
  }

  async findOwned(ownerId: string, id: string): Promise<OwnedJobRecord | null> {
    const result = await this.db.query<OwnedJobRow>(
      `SELECT id, "ownerId", title, "companyName", location, category, description, "workplaceType", status, "createdAt", "updatedAt"
       FROM "Job" WHERE "ownerId" = $1 AND id = $2`,
      [ownerId, id]
    );
    const row = result.rows[0];
    return row ? { ...publicJob(row), ownerId: row.ownerId } : null;
  }

  async create(ownerId: string, fields: JobInput): Promise<OwnedJobRecord> {
    const result = await this.db.query<OwnedJobRow>(
      `INSERT INTO "Job" (id, "ownerId", title, "companyName", location, category, description, "workplaceType", status, "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, 'active', NOW(), NOW())
       RETURNING id, "ownerId", title, "companyName", location, category, description, "workplaceType", status, "createdAt", "updatedAt"`,
      [ownerId, fields.title, fields.companyName, fields.location, fields.category, fields.description, fields.workplaceType ?? null]
    );
    const row = result.rows[0];
    return { ...publicJob(row), ownerId: row.ownerId };
  }

  async updateOwned(ownerId: string, id: string, fields: JobUpdate): Promise<OwnedJobRecord | null> {
    const columns: Array<[keyof JobUpdate, string]> = [
      ["title", "title"],
      ["description", "description"],
      ["location", "location"],
      ["category", "category"],
      ["workplaceType", `"workplaceType"`],
      ["status", "status"]
    ];
    const entries = columns.filter(([key]) => fields[key] !== undefined);
    if (!entries.length) return null;
    const values: unknown[] = [ownerId, id];
    const updates = entries.map(([key, column]) => {
      values.push(fields[key]);
      const cast = key === "status" ? `::"JobStatus"` : "";
      return `${column} = $${values.length}${cast}`;
    });
    updates.push(`"updatedAt" = NOW()`);
    const result = await this.db.query<OwnedJobRow>(
      `UPDATE "Job" SET ${updates.join(", ")} WHERE "ownerId" = $1 AND id = $2
       RETURNING id, "ownerId", title, "companyName", location, category, description, "workplaceType", status, "createdAt", "updatedAt"`,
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
