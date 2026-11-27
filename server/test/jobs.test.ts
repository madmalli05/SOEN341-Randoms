import request from "supertest";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";

const recruiterId = "30000000-0000-4000-8000-000000000001";
const jobs = [
  ["40000000-0000-4000-8000-000000000001", "Junior TypeScript Developer", "Montreal, QC", "Software", "Build TypeScript web applications.", "active", "2026-10-20T12:00:00Z"],
  ["40000000-0000-4000-8000-000000000002", "Senior TypeScript Developer", "Toronto, ON", "Software", "Lead platform delivery.", "active", "2026-10-19T12:00:00Z"],
  ["40000000-0000-4000-8000-000000000003", "QA Intern", "Montreal, QC", "Quality Assurance", "Test candidate workflows.", "active", "2026-10-18T12:00:00Z"],
  ["40000000-0000-4000-8000-000000000004", "Closed Developer", "Montreal, QC", "Software", "This role is closed.", "closed", "2026-10-17T12:00:00Z"]
] as const;

beforeEach(async () => {
  const db = database();
  await db.query(
    `INSERT INTO "User" (id, email, "fullName", "passwordSalt", "passwordHash", role, "companyName", "createdAt", "updatedAt")
     VALUES ($1, 'recruiter@example.com', 'Synthetic Recruiter', 'salt', 'hash', 'recruiter', 'Example Labs', NOW(), NOW())`, [recruiterId]
  );
  for (const job of jobs) await db.query(
    `INSERT INTO "Job" (id, "ownerId", title, "companyName", location, category, description, status, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, 'Example Labs', $4, $5, $6, $7, $8, $8)`, [job[0], recruiterId, job[1], job[2], job[3], job[4], job[5], job[6]]
  );
});

it("lists only active jobs with stable pagination", async () => {
  const first = await request(createApp()).get("/api/jobs?page=1&limit=2").expect(200);
  expect(first.body.pagination).toEqual({ page: 1, limit: 2, total: 3, totalPages: 2 });
  expect(first.body.jobs.map((job: { id: string }) => job.id)).toEqual([jobs[0][0], jobs[1][0]]);
  const second = await request(createApp()).get("/api/jobs?page=2&limit=2").expect(200);
  expect(second.body.jobs.map((job: { id: string }) => job.id)).toEqual([jobs[2][0]]);
});

it("combines case-insensitive keyword, location, and category filters and returns empty results", async () => {
  const found = await request(createApp()).get("/api/jobs?keyword=typescript&location=montreal&category=software").expect(200);
  expect(found.body.jobs).toHaveLength(1);
  expect(found.body.jobs[0]).toMatchObject({ title: "Junior TypeScript Developer", companyName: "Example Labs", status: "active" });
  const empty = await request(createApp()).get("/api/jobs?keyword=typescript&category=quality%20assurance").expect(200);
  expect(empty.body).toMatchObject({ jobs: [], pagination: { total: 0, totalPages: 0 } });
});

it("validates pagination values", async () => {
  await request(createApp()).get("/api/jobs?page=0").expect(400);
  await request(createApp()).get("/api/jobs?limit=101").expect(400);
  await request(createApp()).get("/api/jobs?page=one").expect(400);
});

it("returns active details and hides invalid, missing, and closed jobs", async () => {
  await request(createApp()).get(`/api/jobs/${jobs[0][0]}`).expect(200).expect(response => {
    expect(response.body).toMatchObject({ id: jobs[0][0], title: jobs[0][1], location: jobs[0][2], category: jobs[0][3] });
  });
  await request(createApp()).get(`/api/jobs/${jobs[3][0]}`).expect(404);
  await request(createApp()).get("/api/jobs/not-a-uuid").expect(404);
  await request(createApp()).get("/api/jobs/49999999-0000-4000-8000-000000000099").expect(404);
});

it("rejects an overlong category filter", async () => {
  await request(createApp()).get("/api/jobs").query({ category: "x".repeat(81) }).expect(400);
});

it("hides expired active postings from filtered listings and details", async () => {
  // Far in the past so the fixture is independent of the machine's current date/timezone.
  await database().query(`UPDATE "Job" SET deadline = '2000-01-01' WHERE id = $1`, [jobs[0][0]]);
  const found = await request(createApp()).get("/api/jobs").query({ keyword: "developer", location: "montreal", category: "software" }).expect(200);
  expect(found.body).toMatchObject({ jobs: [], pagination: { total: 0, totalPages: 0 } });
  await request(createApp()).get(`/api/jobs/${jobs[0][0]}`).expect(404);
});
