import type { Database } from "../database.js";

export type JobRecord = {
  id: string; title: string; companyName: string; location: string; category: string;
  description: string; workplaceType?: string; status: "active" | "closed"; createdAt: string; updatedAt: string;
};
type JobRow = Omit<JobRecord, "createdAt" | "updatedAt"> & { createdAt: Date; updatedAt: Date };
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
}
