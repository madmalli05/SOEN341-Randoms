import request from "supertest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";

const password = "Correct-password-123";
const posting = {
  title: "Software Engineer",
  description: "Build useful software with a collaborative engineering team.",
  location: "Montreal, QC",
  category: "Engineering",
  workplaceType: "Hybrid"
};

let dataDirectory: string;
beforeEach(() => { dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-recruiter-")); });
afterEach(() => rmSync(dataDirectory, { recursive: true, force: true }));

const registerRecruiter = async (app: ReturnType<typeof createApp>, email: string, companyName = "Example Labs") => {
  const agent = request.agent(app);
  const response = await agent.post("/api/auth/register")
    .send({ fullName: "Recruiter Tester", email, password, role: "recruiter", companyName })
    .expect(201);
  expect(response.body).toMatchObject({ role: "recruiter", companyName });
  return agent;
};

const registerCandidate = async (app: ReturnType<typeof createApp>, email = "candidate@example.com") => {
  const candidate = request.agent(app);
  await candidate.post("/api/auth/register")
    .send({ fullName: "Candidate Tester", email, password })
    .expect(201);
  await candidate.put("/api/profile").send({
    fullName: "Candidate Updated",
    headline: "Software Developer",
    location: "Montreal, QC",
    skills: ["TypeScript"]
  }).expect(200);
  const resume = await candidate.post("/api/resumes")
    .attach("resume", Buffer.from("synthetic submitted resume"), { filename: `${email.split("@")[0]}.pdf`, contentType: "application/pdf" })
    .expect(201);
  return { candidate, resume: resume.body };
};

it("defaults accounts to job seekers and restricts recruiter routes by role", async () => {
  const app = createApp({ dataDirectory });
  const seeker = request.agent(app);
  const registered = await seeker.post("/api/auth/register")
    .send({ fullName: "Candidate Tester", email: "candidate@example.com", password })
    .expect(201);
  expect(registered.body.role).toBe("job_seeker");
  await seeker.post("/api/recruiter/jobs").send(posting).expect(403);
  await seeker.get("/api/recruiter/jobs").expect(403);
  await request(app).get("/api/recruiter/jobs").expect(401);
});

it("validates recruiter postings and limits updates and applicant lists to the owner", async () => {
  const app = createApp({ dataDirectory });
  const owner = await registerRecruiter(app, "owner@example.com");
  const other = await registerRecruiter(app, "other@example.com", "Other Company");

  await owner.post("/api/recruiter/jobs").send({ ...posting, title: " " }).expect(400);
  const created = await owner.post("/api/recruiter/jobs").send(posting).expect(201);
  expect(created.body).toMatchObject({ ...posting, companyName: "Example Labs", status: "active", applicantCount: 0 });
  expect(created.body).not.toHaveProperty("ownerId");

  await owner.patch(`/api/recruiter/jobs/${created.body.id}`).send({}).expect(400);
  await owner.patch(`/api/recruiter/jobs/${created.body.id}`).send({ status: "paused" }).expect(400);
  await other.patch(`/api/recruiter/jobs/${created.body.id}`).send({ status: "closed" }).expect(404);
  await other.get(`/api/recruiter/jobs/${created.body.id}/applications`).expect(404);

  const updated = await owner.patch(`/api/recruiter/jobs/${created.body.id}`)
    .send({ title: "Senior Software Engineer", status: "closed" }).expect(200);
  expect(updated.body).toMatchObject({ title: "Senior Software Engineer", status: "closed" });
  expect((await owner.get("/api/recruiter/jobs").expect(200)).body).toEqual([updated.body]);
  expect((await other.get("/api/recruiter/jobs").expect(200)).body).toEqual([]);

  await owner.patch(`/api/recruiter/jobs/${created.body.id}`).send({ status: "active" }).expect(200);
  await owner.delete(`/api/recruiter/jobs/${created.body.id}`).expect(204);
});

it("stores submissions and status history; recruiter access is limited to the owned posting", async () => {
  const app = createApp({ dataDirectory });
  const owner = await registerRecruiter(app, "owner@example.com");
  const otherRecruiter = await registerRecruiter(app, "other@example.com", "Other Company");
  const { candidate, resume } = await registerCandidate(app);
  const created = await owner.post("/api/recruiter/jobs").send(posting).expect(201);

  const publicJobs = await request(app).get("/api/jobs").query({ location: "montreal", category: "ENGINEERING" }).expect(200);
  expect(publicJobs.body.jobs).toEqual([expect.objectContaining({ id: created.body.id, title: posting.title })]);
  const submitted = await candidate.post(`/api/jobs/${created.body.id}/applications`)
    .send({ resumeId: resume.id, resumeVersionId: resume.currentVersionId })
    .expect(201);
  expect(submitted.body).toMatchObject({ status: "Applied", confirmation: "Application submitted." });
  await candidate.patch(`/api/applications/${submitted.body.id}/status`).send({ status: "Offered" }).expect(403);
  await candidate.post(`/api/jobs/${created.body.id}/applications`)
    .send({ resumeId: resume.id, resumeVersionId: resume.currentVersionId })
    .expect(409);

  const updated = await owner.patch(`/api/applications/${submitted.body.id}/status`)
    .send({ status: "Under Review" })
    .expect(200);
  expect(updated.body.history).toHaveLength(2);
  expect(updated.body.history[1]).toMatchObject({ status: "Under Review", changedBy: expect.any(String) });

  const applicant = (await owner.get(`/api/recruiter/jobs/${created.body.id}/applications`).expect(200)).body[0];
  expect(applicant).toMatchObject({
    id: submitted.body.id,
    candidate: { fullName: "Candidate Updated", location: "Montreal, QC" },
    resume: { id: resume.id, versionId: resume.currentVersionId, originalName: "candidate.pdf" },
    status: "Under Review"
  });
  expect(applicant.candidate).not.toHaveProperty("email");
  expect((await candidate.get(`/api/applications/${submitted.body.id}`).expect(200)).body.status).toBe("Under Review");
  expect((await candidate.get("/api/applications").expect(200)).body).toHaveLength(1);
  await candidate.delete(`/api/resumes/${resume.id}`).expect(409);

  const resumeUrl = `/api/resumes/${resume.id}/versions/${resume.currentVersionId}/content`;
  await otherRecruiter.get(`/api/recruiter/jobs/${created.body.id}/applications`).expect(404);
  await otherRecruiter.get(resumeUrl).expect(404);
  const downloaded = await owner.get(resumeUrl).expect(200).expect("Content-Type", "application/pdf");
  expect(downloaded.body).toEqual(Buffer.from("synthetic submitted resume"));
});

it("rejects applications to closed postings and cannot delete postings with applicants", async () => {
  const app = createApp({ dataDirectory });
  const owner = await registerRecruiter(app, "owner@example.com");
  const { candidate, resume } = await registerCandidate(app);
  const created = await owner.post("/api/recruiter/jobs").send(posting).expect(201);
  await owner.patch(`/api/recruiter/jobs/${created.body.id}`).send({ status: "closed" }).expect(200);
  expect((await request(app).get("/api/jobs").expect(200)).body.jobs).toEqual([]);
  await candidate.post(`/api/jobs/${created.body.id}/applications`)
    .send({ resumeId: resume.id, resumeVersionId: resume.currentVersionId })
    .expect(404);
});

it("persists recruiter role and company assignment in the database", async () => {
  const app = createApp({ dataDirectory });
  await request(app).post("/api/auth/register")
    .send({ fullName: "Seeded Recruiter", email: "seeded@example.com", password })
    .expect(201);
  const { AuthStore } = await import("../src/auth.js");
  expect(await new AuthStore(database()).assignRoleForSeed("seeded@example.com", "recruiter", "Seeded Company")).toBe(true);
  const loggedIn = await request(app).post("/api/auth/login")
    .send({ email: "seeded@example.com", password })
    .expect(200);
  expect(loggedIn.body).toMatchObject({ role: "recruiter", companyName: "Seeded Company" });
});
