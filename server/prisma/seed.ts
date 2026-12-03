import { scrypt, randomBytes } from "node:crypto";
import { promisify } from "node:util";
import { createDatabase } from "../src/database.js";
import { localDate } from "../src/repositories/jobs.js";

const derive = promisify(scrypt);
const db = createDatabase();
const password = "Demo-password-123";

const upsertUser = async (input: { id: string; email: string; fullName: string; role: "job_seeker" | "recruiter"; companyName?: string }) => {
  const salt = randomBytes(16).toString("hex");
  const hash = (await derive(password, salt, 64) as Buffer).toString("hex");
  await db.query(
    `INSERT INTO "User" (id, email, "fullName", "passwordSalt", "passwordHash", role, "companyName", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
     ON CONFLICT (email) DO UPDATE SET "fullName" = EXCLUDED."fullName", role = EXCLUDED.role, "companyName" = EXCLUDED."companyName", "updatedAt" = NOW()`,
    [input.id, input.email, input.fullName, salt, hash, input.role, input.companyName ?? null]
  );
  // Every account has a Profile row (registration creates one), so the seed must too: the recruiter profile API reads it.
  const isRecruiter = input.role === "recruiter";
  await db.query(
    `INSERT INTO "Profile" (id, "userId", "fullName", headline, location, skills, "createdAt", "updatedAt")
     VALUES (gen_random_uuid(), $1, $2, $3, 'Montreal, QC', $4, NOW(), NOW())
     ON CONFLICT ("userId") DO NOTHING`,
    [input.id, input.fullName, isRecruiter ? "Recruiting team" : "Software engineering student", isRecruiter ? [] : ["TypeScript", "Testing"]]
  );
};

const recruiterId = "10000000-0000-4000-8000-000000000001";
await upsertUser({ id: recruiterId, email: "recruiter@example.com", fullName: "Synthetic Recruiter", role: "recruiter", companyName: "CareerConnect Demo Labs" });
await upsertUser({ id: "10000000-0000-4000-8000-000000000002", email: "jobseeker@example.com", fullName: "Synthetic Job Seeker", role: "job_seeker" });

const jobs = [
  ["20000000-0000-4000-8000-000000000001", "Junior TypeScript Developer", "Montreal, QC", "Software", "Build accessible web features in TypeScript and React with a collaborative product team. Write automated tests, store data in PostgreSQL and use Git for code review. Experience with Docker is a plus.", "Hybrid", "active", "2026-10-20T12:00:00Z"],
  ["20000000-0000-4000-8000-000000000002", "Quality Assurance Intern", "Toronto, ON", "Quality Assurance", "Create reliable automated tests for candidate workflows. Report defects clearly, check accessibility, and use Git and TypeScript test tools. Experience with Jest or Playwright is a plus.", "Remote", "active", "2026-10-19T12:00:00Z"],
  ["20000000-0000-4000-8000-000000000003", "Archived Demo Role", "Montreal, QC", "Software", "A closed posting used to verify public visibility rules.", "On-site", "closed", "2026-10-18T12:00:00Z"]
] as const;
// #91: demo deadlines are relative to the day the seed runs (Montreal calendar dates) so they never go stale.
const deadlineIn = (days: number) => localDate(new Date(Date.now() + days * 86_400_000));
// The QA internship closes tomorrow so the seeded deadline reminder (#93) is due as soon as the job seeker signs in.
const deadlines = [deadlineIn(45), deadlineIn(1), deadlineIn(30)];
for (const [index, job] of jobs.entries()) {
  await db.query(
    `INSERT INTO "Job" (id, "ownerId", title, "companyName", location, category, description, "workplaceType", status, deadline, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, 'CareerConnect Demo Labs', $4, $5, $6, $7, $8, $10::date, $9, $9)
     ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, location = EXCLUDED.location, category = EXCLUDED.category,
       description = EXCLUDED.description, "workplaceType" = EXCLUDED."workplaceType", status = EXCLUDED.status,
       deadline = EXCLUDED.deadline, "updatedAt" = NOW()`,
    [job[0], recruiterId, job[1], job[2], job[3], job[4], job[5], job[6], job[7], deadlines[index]]
  );
}

// #93: the synthetic job seeker asked to be reminded about the QA internship deadline.
await db.query(
  `INSERT INTO "JobReminder" ("userId", "jobId") VALUES ($1, $2) ON CONFLICT DO NOTHING`,
  ["10000000-0000-4000-8000-000000000002", "20000000-0000-4000-8000-000000000002"]
);

console.log("Seeded synthetic recruiter, job seeker, and representative jobs. Demo password: Demo-password-123");
await db.end();
