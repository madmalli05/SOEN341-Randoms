import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { Database } from "./database.js";

export type Profile = { fullName: string; headline: string; location: string; skills: string[]; updatedAt: string };
export type ResumeVersion = { id: string; originalName: string; mimeType: string; size: number; uploadedAt: string };
export type ResumeRecord = ResumeVersion & { id: string; currentVersionId: string; versions: ResumeVersion[] };
type ProfileRow = { fullName: string; headline: string; location: string; skills: string[]; updatedAt: Date };
type VersionRow = { id: string; originalName: string; mimeType: string; size: number; createdAt: Date; storageKey: string };
type ResumeRow = { id: string; currentVersionId: string; versions: VersionRow[] };

const profileFrom = (row: ProfileRow): Profile => ({ ...row, updatedAt: row.updatedAt.toISOString() });
const versionFrom = (row: VersionRow): ResumeVersion => ({
  id: row.id, originalName: row.originalName, mimeType: row.mimeType, size: row.size, uploadedAt: row.createdAt.toISOString()
});
const safeName = (name: string) => name.replace(/[\\/\0-\x1f\x7f]/g, "_").slice(0, 180) || "resume";

export const createUserStore = (db: Database, userId: string, dataDirectory = resolve(process.env.CAREERCONNECT_DATA_DIR ?? "data", "resume-files")) => {
  const filePath = (storageKey: string) => join(dataDirectory, ...storageKey.split("/"));
  const writeVersion = async (resumeId: string, versionId: string, bytes: Buffer) => {
    const storageKey = `${userId}/${resumeId}/${versionId}.blob`;
    const path = filePath(storageKey);
    await mkdir(join(dataDirectory, userId, resumeId), { recursive: true, mode: 0o700 });
    const temporary = `${path}.${randomUUID()}.tmp`;
    await writeFile(temporary, bytes, { mode: 0o600 });
    await rename(temporary, path);
    return { storageKey, path };
  };
  const loadResume = async (resumeId: string): Promise<ResumeRecord | null> => {
    const resume = await db.query<ResumeRow>(
      `SELECT r.id, r."currentVersionId",
        COALESCE(json_agg(json_build_object('id', v.id, 'originalName', v."originalName", 'mimeType', v."mimeType", 'size', v.size, 'createdAt', v."createdAt", 'storageKey', v."storageKey") ORDER BY v."createdAt") FILTER (WHERE v.id IS NOT NULL), '[]') AS versions
       FROM "Resume" r LEFT JOIN "ResumeVersion" v ON v."resumeId" = r.id
       WHERE r.id = $1 AND r."ownerId" = $2 AND r."deletedAt" IS NULL GROUP BY r.id`, [resumeId, userId]
    );
    const row = resume.rows[0];
    if (!row) return null;
    const versions = row.versions.map(item => versionFrom({ ...item, createdAt: new Date(item.createdAt) }));
    const current = versions.find(version => version.id === row.currentVersionId)!;
    return { ...current, id: row.id, currentVersionId: row.currentVersionId, versions };
  };

  return {
    profileStore: {
      get: async (): Promise<Profile> => {
        const result = await db.query<ProfileRow>(`SELECT "fullName", headline, location, skills, "updatedAt" FROM "Profile" WHERE "userId" = $1`, [userId]);
        if (!result.rows[0]) throw new Error("Profile not found.");
        return profileFrom(result.rows[0]);
      },
      update: async (next: Omit<Profile, "updatedAt">): Promise<Profile> => {
        const result = await db.query<ProfileRow>(
          `UPDATE "Profile" SET "fullName" = $2, headline = $3, location = $4, skills = $5, "updatedAt" = NOW()
           WHERE "userId" = $1 RETURNING "fullName", headline, location, skills, "updatedAt"`,
          [userId, next.fullName, next.headline, next.location, next.skills]
        );
        return profileFrom(result.rows[0]);
      }
    },
    resumeStore: {
      list: async (): Promise<ResumeRecord[]> => {
        const ids = await db.query<{ id: string }>(`SELECT id FROM "Resume" WHERE "ownerId" = $1 AND "deletedAt" IS NULL ORDER BY "createdAt" DESC, id`, [userId]);
        return (await Promise.all(ids.rows.map(row => loadResume(row.id)))).filter((item): item is ResumeRecord => Boolean(item));
      },
      add: async (file: Express.Multer.File): Promise<ResumeRecord> => {
        const resumeId = randomUUID(); const versionId = randomUUID();
        const stored = await writeVersion(resumeId, versionId, file.buffer); const client = await db.connect();
        try {
          await client.query("BEGIN");
          await client.query(`INSERT INTO "Resume" (id, "ownerId", "createdAt", "updatedAt") VALUES ($1, $2, NOW(), NOW())`, [resumeId, userId]);
          await client.query(`INSERT INTO "ResumeVersion" (id, "resumeId", "originalName", "mimeType", size, "storageKey", "createdAt") VALUES ($1, $2, $3, $4, $5, $6, NOW())`, [versionId, resumeId, safeName(file.originalname), file.mimetype, file.size, stored.storageKey]);
          await client.query(`UPDATE "Resume" SET "currentVersionId" = $2 WHERE id = $1`, [resumeId, versionId]);
          await client.query("COMMIT");
        } catch (error) { await client.query("ROLLBACK"); await rm(stored.path, { force: true }); throw error; }
        finally { client.release(); }
        return (await loadResume(resumeId))!;
      },
      replace: async (resumeId: string, file: Express.Multer.File): Promise<ResumeRecord | null> => {
        if (!await loadResume(resumeId)) return null;
        const versionId = randomUUID(); const stored = await writeVersion(resumeId, versionId, file.buffer); const client = await db.connect();
        try {
          await client.query("BEGIN");
          await client.query(`INSERT INTO "ResumeVersion" (id, "resumeId", "originalName", "mimeType", size, "storageKey", "createdAt") VALUES ($1, $2, $3, $4, $5, $6, NOW())`, [versionId, resumeId, safeName(file.originalname), file.mimetype, file.size, stored.storageKey]);
          const updated = await client.query(`UPDATE "Resume" SET "currentVersionId" = $3, "updatedAt" = NOW() WHERE id = $1 AND "ownerId" = $2 AND "deletedAt" IS NULL RETURNING id`, [resumeId, userId, versionId]);
          if (!updated.rowCount) throw new Error("Resume not found.");
          await client.query("COMMIT");
        } catch (error) {
          await client.query("ROLLBACK"); await rm(stored.path, { force: true });
          if (error instanceof Error && error.message === "Resume not found.") return null;
          throw error;
        } finally { client.release(); }
        return loadResume(resumeId);
      },
      getVersion: async (resumeId: string, versionId: string, includeArchived = false) => {
        const result = await db.query<VersionRow>(
          `SELECT v.id, v."originalName", v."mimeType", v.size, v."createdAt", v."storageKey" FROM "ResumeVersion" v
           JOIN "Resume" r ON r.id = v."resumeId"
           WHERE v.id = $1 AND v."resumeId" = $2 AND r."ownerId" = $3 AND ($4 OR r."deletedAt" IS NULL)`,
          [versionId, resumeId, userId, includeArchived]
        );
        const row = result.rows[0]; if (!row) return null;
        return { version: versionFrom(row), content: await readFile(filePath(row.storageKey)) };
      },
      remove: async (resumeId: string): Promise<boolean> => {
        const result = await db.query(`UPDATE "Resume" SET "deletedAt" = NOW(), "updatedAt" = NOW() WHERE id = $1 AND "ownerId" = $2 AND "deletedAt" IS NULL`, [resumeId, userId]);
        return Boolean(result.rowCount);
      }
    }
  };
};
