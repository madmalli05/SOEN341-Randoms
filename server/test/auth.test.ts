import request from "supertest";
import { createApp } from "../src/app.js";
import { database } from "../src/database.js";
const details = { fullName: "Alice Tester", email: "alice@example.com", password: "Correct-password-123" };
it("registers, resumes a session, logs out, rejects the old cookie, and logs back in", async () => {
  const app = createApp(); const agent = request.agent(app);
  const created = await agent.post("/api/auth/register").send(details).expect(201);
  expect(created.body).not.toHaveProperty("hash");
  const cookie = created.headers["set-cookie"][0];
  expect(cookie).toContain("HttpOnly"); expect(cookie).toContain("SameSite=Lax");
  await agent.get("/api/auth/me").expect(200);
  await agent.get("/api/profile").expect(200);
  await agent.post("/api/auth/logout").expect(204);
  await request(app).get("/api/profile").set("Cookie", cookie).expect(401);
  await agent.post("/api/auth/login").send(details).expect(200);
});
it("rejects duplicate emails including alternate case, bad input, and invalid credentials", async () => {
  const app = createApp();
  await request(app).post("/api/auth/register").send(details).expect(201);
  await request(app).post("/api/auth/register").send({ ...details, email: " ALICE@example.com " }).expect(409);
  await request(app).post("/api/auth/register").send({ ...details, email: "bad", password: "short" }).expect(400);
  const wrong = await request(app).post("/api/auth/login").send({ ...details, password: "wrong-password" }).expect(401);
  const missing = await request(app).post("/api/auth/login").send({ ...details, email: "missing@example.com" }).expect(401);
  expect(wrong.body).toEqual(missing.body);
});
it("creates recruiter accounts when requested and denies access to job-seeker profile and resume APIs", async () => {
  const app = createApp();
  const recruiter = request.agent(app);
  const registered = await recruiter.post("/api/auth/register")
    .send({ ...details, email: "recruiter@example.com", role: "recruiter", companyName: "Example Labs" })
    .expect(201);

  expect(registered.body).toMatchObject({ role: "recruiter", companyName: "Example Labs" });
  await recruiter.get("/api/recruiter/jobs").expect(200, []);
  await recruiter.get("/api/profile").expect(403);
  await recruiter.put("/api/profile").send({}).expect(403);
  await recruiter.get("/api/resumes").expect(403);
  await recruiter.post("/api/resumes").expect(403);
  await recruiter.delete("/api/resumes/example").expect(403);

  const login = await request(app).post("/api/auth/login")
    .send({ email: "recruiter@example.com", password: details.password })
    .expect(200);
  expect(login.body.role).toBe("recruiter");
  expect(login.body.companyName).toBe("Example Labs");
});
it("requires a company name for recruiter registration and rejects invalid company names", async () => {
  const app = createApp();
  await request(app).post("/api/auth/register")
    .send({ ...details, role: "recruiter" })
    .expect(400);
  await request(app).post("/api/auth/register")
    .send({ ...details, role: "recruiter", companyName: " " })
    .expect(400);
});
it("rejects unrecognized account roles during registration", async () => {
  await request(createApp()).post("/api/auth/register")
    .send({ ...details, role: "administrator" })
    .expect(400);
});
it("protects all profile and resume operations before login", async () => {
  const app = createApp();
  await request(app).get("/api/profile").expect(401);
  await request(app).put("/api/profile").send({}).expect(401);
  await request(app).get("/api/resumes").expect(401);
  await request(app).post("/api/resumes").expect(401);
  await request(app).delete("/api/resumes/example").expect(401);
});
it("isolates profiles and resumes between users", async () => {
  const app = createApp(); const alice = request.agent(app); const bob = request.agent(app);
  await alice.post("/api/auth/register").send(details).expect(201);
  await bob.post("/api/auth/register").send({ ...details, fullName: "Bob Tester", email: "bob@example.com" }).expect(201);
  const upload = await alice.post("/api/resumes").attach("resume", Buffer.from("synthetic"), { filename: "a.pdf", contentType: "application/pdf" }).expect(201);
  expect((await bob.get("/api/resumes")).body).toEqual([]);
  expect((await bob.get("/api/profile")).body.fullName).toBe("Bob Tester");
  await bob.delete(`/api/resumes/${upload.body.id}`).expect(404);
  expect((await alice.get("/api/resumes")).body).toHaveLength(1);
});
it("persists salted password hashes and restores a database-backed session in a new app instance", async () => {
  const db = database(); const app = createApp({ db });
  const created = await request(app).post("/api/auth/register").send(details).expect(201);
  const cookie = created.headers["set-cookie"][0];
  const stored = (await db.query<{ passwordSalt: string; passwordHash: string }>(`SELECT "passwordSalt", "passwordHash" FROM "User" WHERE email = $1`, [details.email])).rows[0];
  expect(stored.passwordSalt).toHaveLength(32);
  expect(stored.passwordHash).toHaveLength(128);
  expect(stored.passwordHash).not.toContain(details.password);
  const restarted = createApp({ db });
  await request(restarted).get("/api/auth/me").set("Cookie", cookie).expect(200);
  await request(restarted).post("/api/auth/login").send(details).expect(200);
});
it("requires a company name for recruiter registration and rejects unknown roles", async () => {
  await request(createApp()).post("/api/auth/register")
    .send({ ...details, role: "recruiter" })
    .expect(400);
  await request(createApp()).post("/api/auth/register")
    .send({ ...details, email: "recruiter@example.com", role: "recruiter", companyName: "Example Labs" })
    .expect(201);
  await request(createApp()).post("/api/auth/register")
    .send({ ...details, email: "admin@example.com", role: "administrator", companyName: "Example Labs" })
    .expect(400);
  expect((await database().query(`SELECT role, "companyName" FROM "User" WHERE email = $1`, ["recruiter@example.com"])).rows[0])
    .toMatchObject({ role: "recruiter", companyName: "Example Labs" });
});
it("rejects cross-origin writes and throttles repeated login attempts", async () => {
  const app = createApp();
  await request(app).post("/api/auth/register").set("Origin", "https://untrusted.example").send(details).expect(403);
  for (let i = 0; i < 20; i++) await request(app).post("/api/auth/login").send({}).expect(401);
  await request(app).post("/api/auth/login").send({}).expect(429);
});
