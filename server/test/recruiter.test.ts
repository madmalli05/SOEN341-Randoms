import request from "supertest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../src/app.js";
import { AuthStore } from "../src/auth.js";

const password = "Correct-password-123";
const posting = {
  title: "Software Engineer",
  description: "Build useful software with a collaborative engineering team.",
  location: "Montreal, QC",
  category: "Engineering",
  workplaceType: "Hybrid"
};

const registerRecruiter = async (app: ReturnType<typeof createApp>, email: string, companyName = "Example Labs") => {
  const agent = request.agent(app);
  await agent.post("/api/auth/register")
    .send({ fullName: "Recruiter Tester", email, password, role: "recruiter", companyName })
    .expect(201);
  return agent;
};

it("defaults role-less registration to job seeker and denies recruiter-only routes", async () => {
  const auth = new AuthStore(null);
  const app = createApp(auth);
  await request(app).get("/api/recruiter/jobs").expect(401);

  const seeker = request.agent(app);
  const registered = await seeker.post("/api/auth/register")
    .send({ fullName: "Candidate Tester", email: "candidate@example.com", password })
    .expect(201);
  expect(registered.body.role).toBe("job_seeker");
  await seeker.post("/api/recruiter/jobs").send(posting).expect(403);
  await seeker.get("/api/recruiter/jobs").expect(403);
});

it("validates postings and permits only their recruiter to edit, close, or list them", async () => {
  const auth = new AuthStore(null);
  const app = createApp(auth);
  const owner = await registerRecruiter(app, "owner@example.com");
  const anotherRecruiter = await registerRecruiter(app, "other@example.com", "Other Company");

  await owner.post("/api/recruiter/jobs").send({ ...posting, title: " " }).expect(400);
  const created = await owner.post("/api/recruiter/jobs").send(posting).expect(201);
  expect(created.body).toMatchObject({ ...posting, companyName: "Example Labs", status: "active", applicantCount: 0 });
  expect(created.body).not.toHaveProperty("ownerId");
  await owner.post("/api/recruiter/jobs").send({ ...posting, companyName: "Impersonated Company" }).expect(400);

  await owner.patch(`/api/recruiter/jobs/${created.body.id}`).send({}).expect(400);
  await owner.patch(`/api/recruiter/jobs/${created.body.id}`).send({ status: "paused" }).expect(400);
  await owner.patch(`/api/recruiter/jobs/${created.body.id}`).send({ companyName: "Another Company" }).expect(400);
  const updated = await owner.patch(`/api/recruiter/jobs/${created.body.id}`)
    .send({ title: "Senior Software Engineer", status: "closed" }).expect(200);
  expect(updated.body).toMatchObject({ title: "Senior Software Engineer", status: "closed" });
  expect((await owner.get("/api/recruiter/jobs").expect(200)).body).toEqual([updated.body]);

  await anotherRecruiter.get("/api/recruiter/jobs").expect(200).expect([]);
  await anotherRecruiter.patch(`/api/recruiter/jobs/${created.body.id}`).send({ status: "active" }).expect(404);
  await anotherRecruiter.delete(`/api/recruiter/jobs/${created.body.id}`).expect(404);
  const otherCompanyJob = await anotherRecruiter.post("/api/recruiter/jobs").send(posting).expect(201);
  expect(otherCompanyJob.body.companyName).toBe("Other Company");
  expect(otherCompanyJob.body.companyName).not.toBe(created.body.companyName);
  await owner.delete(`/api/recruiter/jobs/${created.body.id}`).expect(204);
  await owner.get("/api/recruiter/jobs").expect(200).expect([]);
});

it("lets the posting owner review the submitted candidate and exact resume version", async () => {
  const auth = new AuthStore(null);
  const app = createApp(auth);
  const owner = await registerRecruiter(app, "owner@example.com");
  const candidate = request.agent(app);
  await candidate.post("/api/auth/register")
    .send({ fullName: "Candidate Tester", email: "candidate@example.com", password })
    .expect(201);
  await candidate.put("/api/profile").send({
    fullName: "Candidate Updated",
    headline: "Software Developer",
    location: "Montreal, QC",
    skills: ["TypeScript"]
  }).expect(200);
  const resumeBytes = Buffer.from("synthetic submitted resume version");
  const uploaded = await candidate.post("/api/resumes")
    .attach("resume", resumeBytes, { filename: "candidate.pdf", contentType: "application/pdf" })
    .expect(201);
  const created = await owner.post("/api/recruiter/jobs").send(posting).expect(201);

  expect(uploaded.body.currentVersionId).toEqual(expect.any(String));
  expect((await request(app).get("/api/jobs").expect(200)).body)
    .toEqual([expect.objectContaining({ id: created.body.id, title: posting.title })]);
  expect((await request(app).get("/api/jobs").query({ location: "montreal", category: "ENGINEERING" }).expect(200)).body)
    .toHaveLength(1);

  const submitted = await candidate.post(`/api/jobs/${created.body.id}/applications`)
    .send({ resumeId: uploaded.body.id, resumeVersionId: uploaded.body.currentVersionId })
    .expect(201);
  expect(submitted.body).toMatchObject({ status: "Applied", confirmation: "Application submitted." });
  expect((await owner.get("/api/recruiter/jobs").expect(200)).body)
    .toEqual([expect.objectContaining({ id: created.body.id, applicantCount: 1 })]);
  await owner.delete(`/api/recruiter/jobs/${created.body.id}`).expect(409)
    .expect(({ body }) => expect(body.error).toMatch(/has applicants and cannot be deleted/));
  await candidate.patch(`/api/applications/${submitted.body.id}/status`).send({ status: "Offered" }).expect(403);
  const updated = await owner.patch(`/api/applications/${submitted.body.id}/status`)
    .send({ status: "Under Review" })
    .expect(200);
  expect(updated.body.history).toHaveLength(2);
  expect(updated.body.history[1]).toMatchObject({ status: "Under Review", changedBy: expect.any(String) });
  await candidate.post(`/api/jobs/${created.body.id}/applications`)
    .send({ resumeId: uploaded.body.id, resumeVersionId: uploaded.body.currentVersionId })
    .expect(409);

  const applicantResponse = await owner.get(`/api/recruiter/jobs/${created.body.id}/applications`).expect(200);
  const applicant = applicantResponse.body[0];
  expect(applicant).toMatchObject({
    id: submitted.body.id,
    candidate: { fullName: "Candidate Updated", location: "Montreal, QC" },
    resume: { id: uploaded.body.id, versionId: uploaded.body.currentVersionId, originalName: "candidate.pdf" },
    status: "Under Review"
  });
  expect(applicant.candidate).not.toHaveProperty("email");
  expect((await candidate.get("/api/applications").expect(200)).body)
    .toEqual([expect.objectContaining({ id: submitted.body.id, jobId: created.body.id })]);

  const downloaded = await owner.get(`/api/resumes/${uploaded.body.id}/versions/${uploaded.body.currentVersionId}/content`)
    .expect(200)
    .expect("Content-Type", "application/pdf");
  expect(downloaded.headers["content-disposition"]).toContain("candidate.pdf");
  expect(downloaded.body).toEqual(resumeBytes);
  await candidate.delete(`/api/resumes/${uploaded.body.id}`).expect(409);
});

it("denies other recruiters and candidates access to an application's list, details, and submitted bytes", async () => {
  const auth = new AuthStore(null);
  const app = createApp(auth);
  const owner = await registerRecruiter(app, "owner@example.com");
  const otherRecruiter = await registerRecruiter(app, "other@example.com", "Other Company");
  const candidate = request.agent(app);
  await candidate.post("/api/auth/register")
    .send({ fullName: "Candidate Tester", email: "candidate@example.com", password })
    .expect(201);
  const stranger = request.agent(app);
  await stranger.post("/api/auth/register")
    .send({ fullName: "Stranger Tester", email: "stranger@example.com", password })
    .expect(201);

  const uploaded = await candidate.post("/api/resumes")
    .attach("resume", Buffer.from("private resume bytes"), { filename: "private.pdf", contentType: "application/pdf" })
    .expect(201);
  const created = await owner.post("/api/recruiter/jobs").send(posting).expect(201);
  const submitted = await candidate.post(`/api/jobs/${created.body.id}/applications`)
    .send({ resumeId: uploaded.body.id, resumeVersionId: uploaded.body.currentVersionId })
    .expect(201);
  const list = `/api/recruiter/jobs/${created.body.id}/applications`;
  const resume = `/api/resumes/${uploaded.body.id}/versions/${uploaded.body.currentVersionId}/content`;

  await otherRecruiter.get(list).expect(404);
  await candidate.get(list).expect(403);
  await stranger.get(list).expect(403);
  await otherRecruiter.get(`/api/applications/${submitted.body.id}`).expect(404);
  await stranger.get(`/api/applications/${submitted.body.id}`).expect(404);
  await candidate.get(`/api/applications/${submitted.body.id}`).expect(200);
  await owner.get(`/api/applications/${submitted.body.id}`).expect(200);
  await otherRecruiter.get(resume).expect(404);
  await stranger.get(resume).expect(404);
  expect((await candidate.get(resume).expect(200)).body).toEqual(Buffer.from("private resume bytes"));
  expect((await owner.get(resume).expect(200)).body).toEqual(Buffer.from("private resume bytes"));
});

it("does not list or accept applications for closed postings", async () => {
  const auth = new AuthStore(null);
  const app = createApp(auth);
  const recruiter = await registerRecruiter(app, "owner@example.com");
  const candidate = request.agent(app);
  await candidate.post("/api/auth/register")
    .send({ fullName: "Candidate Tester", email: "candidate@example.com", password })
    .expect(201);
  const uploaded = await candidate.post("/api/resumes")
    .attach("resume", Buffer.from("synthetic resume"), { filename: "candidate.pdf", contentType: "application/pdf" })
    .expect(201);
  const created = await recruiter.post("/api/recruiter/jobs").send(posting).expect(201);
  await recruiter.patch(`/api/recruiter/jobs/${created.body.id}`).send({ status: "closed" }).expect(200);

  expect((await request(app).get("/api/jobs").expect(200)).body).toEqual([]);
  await request(app).get(`/api/jobs/${created.body.id}`).expect(404);
  await candidate.post(`/api/jobs/${created.body.id}/applications`)
    .send({ resumeId: uploaded.body.id, resumeVersionId: uploaded.body.currentVersionId })
    .expect(404);
});
it("persists recruiter role assignment for a registered account", async () => {
  const directory = mkdtempSync(join(tmpdir(), "careerconnect-recruiter-"));
  const file = join(directory, "accounts.json");
  try {
    const auth = new AuthStore(file);
    await auth.register("Recruiter Tester", "seeded@example.com", password);
    expect(auth.assignRoleForSeed("seeded@example.com", "recruiter")).toBe(false);
    expect(auth.assignRoleForSeed("seeded@example.com", "recruiter", "Seeded Company")).toBe(true);

    const restarted = new AuthStore(file);
    expect(await restarted.login("seeded@example.com", password)).toMatchObject({
      role: "recruiter",
      companyName: "Seeded Company"
    });
  } finally {
    rmSync(directory, { recursive: true });
  }
});
