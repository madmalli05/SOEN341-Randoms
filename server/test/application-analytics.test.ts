import { randomUUID } from "node:crypto";
import request from "supertest";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";
import { ApplicationAnalytics } from "../src/repositories/applicationAnalytics.js";
import { APPLICATION_STATUSES, type ApplicationStatus } from "../src/repositories/applications.js";

const now = new Date("2026-11-12T12:00:00.000Z");
let owner: string; let other: string; let recruiterId: string; let resume: string;
let candidate: ReturnType<typeof request.agent>; let recruiter: ReturnType<typeof request.agent>;
let app: ReturnType<typeof createApp>;
const register = async (email: string) => {
  const agent = request.agent(app);
  const r = await agent.post("/api/auth/register").send({ fullName: "Synthetic Tester", email, password: "Synthetic-test-123" }).expect(201);
  return { agent, id: r.body.id as string };
};
beforeEach(async () => {
  app = createApp();
  const a = await register("analytics-a@example.com"); owner = a.id; candidate = a.agent;
  other = (await register("analytics-b@example.com")).id;
  const r = await register("analytics-r@example.com"); recruiterId = r.id; recruiter = r.agent;
  await database().query(`UPDATE "User" SET role='recruiter', "companyName"='Synthetic Labs' WHERE id=$1`, [recruiterId]);
  const resumeId = randomUUID(); resume = randomUUID();
  await database().query(`INSERT INTO "Resume" (id,"ownerId","createdAt","updatedAt") VALUES ($1,$2,NOW(),NOW())`, [resumeId,owner]);
  await database().query(`INSERT INTO "ResumeVersion" (id,"resumeId","originalName","mimeType",size,"storageKey","createdAt") VALUES ($1,$2,'synthetic.pdf','application/pdf',1,'not-read',NOW())`,[resume,resumeId]);
});
const insert = async (status: ApplicationStatus, submittedAt: string, candidateId = owner) => {
  submittedAt = new Date(submittedAt).toISOString();
  const job = randomUUID(), id = randomUUID();
  await database().query(`INSERT INTO "Job" (id,"ownerId",title,"companyName",location,category,description,status,"createdAt","updatedAt") VALUES ($1,$2,'Synthetic Role','Synthetic Labs','Montreal','Testing','Synthetic description','active',NOW(),NOW())`,[job,recruiterId]);
  await database().query(`INSERT INTO "Application" (id,"candidateId","jobId","resumeVersionId",status,"submittedAt","updatedAt") VALUES ($1,$2,$3,$4,$5,$6,$6)`,[id,candidateId,job,resume,status,submittedAt]);
  await database().query(`INSERT INTO "ApplicationStatusEvent" (id,"applicationId",status,"changedAt","changedById") VALUES (gen_random_uuid(),$1,$2,$3,$4)`,[id,status,submittedAt,recruiterId]);
  return id;
};
const analytics = () => new ApplicationAnalytics(database());

it("authenticates, denies recruiters, validates query values, and never accepts an account selector", async () => {
  await request(app).get("/api/applications/analytics").expect(401);
  await recruiter.get("/api/applications/analytics").expect(403);
  for (const query of [{ range: "7d" }, { status: "Unknown" }, { page: "0" }, { page: "1.5" }, { candidateId: other }, { range: ["30d", "all"] }]) {
    await candidate.get("/api/applications/analytics").query(query).expect(400);
  }
  const r = await candidate.get("/api/applications/analytics").expect(200);
  expect(r.headers["cache-control"]).toBe("private, no-store");
  expect(r.body.range).toBe("30d"); // Static analytics route was not swallowed by /:id.
});

it("returns every zero status, 30 zero daily buckets, and empty bounded history", async () => {
  const r = await analytics().get(owner,{range:"30d",page:1},now);
  expect(r.total).toBe(0);
  expect(r.counts).toEqual(Object.fromEntries(APPLICATION_STATUSES.map(status=>[status,0])));
  expect(r.timeline).toHaveLength(30);
  expect(r.timeline[0]).toEqual({date:"2026-10-14",count:0});
  expect(r.timeline.at(-1)).toEqual({date:"2026-11-12",count:0});
  expect(r.history).toEqual({page:1,pageSize:20,totalPages:0,applications:[]});
});

it("counts all five statuses and history/events only for the signed-in candidate, without resume/personal fields", async () => {
  for (const status of APPLICATION_STATUSES) await insert(status,now.toISOString());
  const foreign = await insert("Applied",now.toISOString(),other);
  const r = await candidate.get("/api/applications/analytics?range=all").expect(200);
  expect(r.body.total).toBe(5);
  expect(r.body.counts).toEqual(Object.fromEntries(APPLICATION_STATUSES.map(status=>[status,1])));
  expect(r.body.timeline.reduce((sum:number,p:{count:number})=>sum+p.count,0)).toBe(5);
  expect(r.body.history.applications).toHaveLength(5);
  for(const item of r.body.history.applications){
    expect(item.id).not.toBe(foreign);
    expect(Object.keys(item).sort()).toEqual(["id","jobId","jobTitle","companyName","submittedAt","status","history"].sort());
    expect(item.history).toHaveLength(1);
    expect(item.history[0]).toEqual({status:item.status,changedAt:now.toISOString()});
  }
  expect(JSON.stringify(r.body)).not.toContain(other);
  expect(JSON.stringify(r.body)).not.toContain("synthetic.pdf");
});

it("uses inclusive UTC calendar-day starts, excludes the future, and handles offset/DST boundaries", async () => {
  await insert("Applied","2026-10-14T00:00:00.000Z"); // exact 30d start
  await insert("Applied","2026-10-13T23:59:59.999Z"); // outside
  await insert("Interview","2026-11-01T23:30:00-05:00"); // Nov 2 UTC, after DST change
  await insert("Offered",now.toISOString()); // exact asOf included
  await insert("Rejected","2026-11-12T12:00:00.001Z"); // future
  const r = await analytics().get(owner,{range:"30d",page:1},now);
  expect(r.total).toBe(3);
  expect(r.timeline.find(p=>p.date==="2026-10-14")?.count).toBe(1);
  expect(r.timeline.find(p=>p.date==="2026-11-02")?.count).toBe(1);
  expect(r.timeline.at(-1)?.count).toBe(1);
  expect(r.from).toBe("2026-10-14T00:00:00.000Z");
});

it("documents 90d daily and 365d/all monthly buckets including year/leap boundaries and gaps", async () => {
  const leapNow = new Date("2024-03-01T12:00:00Z");
  await insert("Applied","2023-03-03T00:00:00Z"); // 365 calendar days inclusive start
  await insert("Applied","2023-03-02T23:59:59Z");
  await insert("Interview","2024-02-29T23:30:00-02:00"); // March 1 UTC
  const year = await analytics().get(owner,{range:"365d",page:1},leapNow);
  expect(year.from).toBe("2023-03-03T00:00:00.000Z");
  expect(year.total).toBe(2);
  expect(year.timeline).toHaveLength(13);
  expect(year.timeline[0]).toEqual({date:"2023-03-01",count:1});
  expect(year.timeline.at(-1)).toEqual({date:"2024-03-01",count:1});
  const all = await analytics().get(owner,{range:"all",page:1},leapNow);
  expect(all.total).toBe(3);
  expect(all.timeline.find(p=>p.date==="2023-04-01")?.count).toBe(0);
  const ninety = await analytics().get(owner,{range:"90d",page:1},leapNow);
  expect(ninety.timeline).toHaveLength(90);
  expect(ninety.timeline.at(-1)?.count).toBe(1);
});

it("applies range and current status identically to totals, timeline and history; clearing restores all owned records", async () => {
  await insert("Applied","2026-11-01T00:00:00Z");
  await insert("Rejected","2026-11-01T00:00:00Z");
  await insert("Applied","2025-01-01T00:00:00Z");
  const r = await analytics().get(owner,{range:"30d",status:"Applied",page:1},now);
  expect(r.total).toBe(1);expect(r.counts.Applied).toBe(1);expect(r.counts.Rejected).toBe(0);
  expect(r.timeline.reduce((n,p)=>n+p.count,0)).toBe(1);
  expect(r.history.applications.map(a=>a.status)).toEqual(["Applied"]);
  expect((await analytics().get(owner,{range:"all",page:1},now)).total).toBe(3);
});

it("bounds large history while metrics cover every matching application with deterministic tie ordering", async () => {
  for(let i=0;i<43;i++) await insert("Applied",now.toISOString());
  const a=await analytics().get(owner,{range:"all",page:1},now);
  const b=await analytics().get(owner,{range:"all",page:2},now);
  const c=await analytics().get(owner,{range:"all",page:3},now);
  expect([a.total,b.total,c.total]).toEqual([43,43,43]);
  expect([a.history.applications.length,b.history.applications.length,c.history.applications.length]).toEqual([20,20,3]);
  const ids=[...a.history.applications,...b.history.applications,...c.history.applications].map(x=>x.id);
  expect(new Set(ids).size).toBe(43);expect(ids).toEqual([...ids].sort());
  expect(a.counts.Applied).toBe(43);expect(a.timeline[0].count).toBe(43);
});

it("keeps stored UTC buckets and boundaries independent of the database session timezone", async () => {
  await insert("Applied","2026-11-02T00:30:00Z");
  const client = await database().connect();
  try {
    await client.query("SET TIME ZONE 'America/Los_Angeles'");
    const scoped = new ApplicationAnalytics({query: client.query.bind(client)} as unknown as import("../src/database.js").Database);
    const result = await scoped.get(owner,{range:"30d",page:1},now);
    expect(result.timeline.find(p=>p.date==="2026-11-02")?.count).toBe(1);
    expect(result.history.applications[0].submittedAt).toBe("2026-11-02T00:30:00.000Z");
  } finally { await client.query("RESET TIME ZONE"); client.release(); }
});
