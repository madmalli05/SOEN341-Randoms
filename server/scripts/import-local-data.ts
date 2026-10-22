import { constants } from "node:fs";
import { copyFile, mkdir, readFile, stat } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createDatabase } from "../src/database.js";

type LegacyAccount = { id: string; fullName: string; email: string; salt: string; hash: string; role?: "job_seeker" | "recruiter"; companyName?: string };
type LegacyVersion = { id: string; originalName: string; mimeType: string; size: number; uploadedAt: string };
type LegacyResume = LegacyVersion & { id: string; currentVersionId: string; versions: LegacyVersion[]; deletedAt?: string };
type LegacyState = { profile: { fullName: string; headline: string; location: string; skills: string[]; updatedAt: string }; resumes: LegacyResume[] };

const apply = process.argv.includes("--apply");
const legacyRoot = resolve(process.env.LEGACY_DATA_DIR ?? "data");
const destinationRoot = resolve(process.env.CAREERCONNECT_DATA_DIR ?? "data", "resume-files");
const accounts = JSON.parse(await readFile(join(legacyRoot, "accounts.json"), "utf8")) as LegacyAccount[];
const states = new Map<string, LegacyState>();
for (const account of accounts) {
  const statePath = join(legacyRoot, "profile-resume", "users", account.id, "state.json");
  try { states.set(account.id, JSON.parse(await readFile(statePath, "utf8")) as LegacyState); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
}

const versions = [...states.values()].flatMap(state => state.resumes.flatMap(resume => resume.versions));
for (const [userId, state] of states) for (const resume of state.resumes) for (const version of resume.versions) {
  await stat(join(legacyRoot, "profile-resume", "users", userId, "resumes", resume.id, `${version.id}.blob`));
}
console.log(`Preflight: ${accounts.length} accounts, ${states.size} profiles, ${versions.length} resume versions. Source files are readable.`);
if (!apply) {
  console.log("Dry run only. Re-run with --apply after reviewing DATABASE_URL, LEGACY_DATA_DIR, and CAREERCONNECT_DATA_DIR.");
  process.exit(0);
}

const db = createDatabase(); const client = await db.connect();
try {
  await client.query("BEGIN");
  for (const account of accounts) {
    await client.query(
      `INSERT INTO "User" (id, email, "fullName", "passwordSalt", "passwordHash", role, "companyName", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW()) ON CONFLICT (id) DO NOTHING`,
      [account.id, account.email.toLowerCase(), account.fullName, account.salt, account.hash, account.role === "recruiter" ? "recruiter" : "job_seeker", account.companyName ?? null]
    );
    const state = states.get(account.id); if (!state) continue;
    await client.query(
      `INSERT INTO "Profile" (id, "userId", "fullName", headline, location, skills, "createdAt", "updatedAt")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $6)
       ON CONFLICT ("userId") DO UPDATE SET "fullName" = EXCLUDED."fullName", headline = EXCLUDED.headline, location = EXCLUDED.location, skills = EXCLUDED.skills, "updatedAt" = EXCLUDED."updatedAt"`,
      [account.id, state.profile.fullName, state.profile.headline, state.profile.location, state.profile.skills, state.profile.updatedAt]
    );
    for (const resume of state.resumes) {
      await client.query(
        `INSERT INTO "Resume" (id, "ownerId", "createdAt", "updatedAt", "deletedAt") VALUES ($1, $2, $3, $3, $4) ON CONFLICT (id) DO NOTHING`,
        [resume.id, account.id, resume.uploadedAt, resume.deletedAt ?? null]
      );
      for (const version of resume.versions) {
        const storageKey = `${account.id}/${resume.id}/${version.id}.blob`;
        await client.query(
          `INSERT INTO "ResumeVersion" (id, "resumeId", "originalName", "mimeType", size, "storageKey", "createdAt") VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO NOTHING`,
          [version.id, resume.id, version.originalName, version.mimeType, version.size, storageKey, version.uploadedAt]
        );
        const destination = join(destinationRoot, ...storageKey.split("/"));
        await mkdir(join(destinationRoot, account.id, resume.id), { recursive: true, mode: 0o700 });
        try { await copyFile(join(legacyRoot, "profile-resume", "users", account.id, "resumes", resume.id, `${version.id}.blob`), destination, constants.COPYFILE_EXCL); }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error; }
      }
      await client.query(`UPDATE "Resume" SET "currentVersionId" = $2 WHERE id = $1`, [resume.id, resume.currentVersionId]);
    }
  }
  await client.query("COMMIT");
  console.log("Import complete. Original JSON and resume files were retained unchanged.");
} catch (error) {
  await client.query("ROLLBACK"); throw error;
} finally { client.release(); await db.end(); }
