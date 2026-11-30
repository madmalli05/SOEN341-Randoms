import request from "supertest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../src/app.js";
import { AuthStore } from "../src/auth.js";
import { database } from "../src/database.js";
import { localDate } from "../src/repositories/jobs.js";

// #114: the recruiter API must never return a posting's internal ownerId, on create, list or update.
const password = "Correct-password-123";
const posting = {
  title: "Synthetic Privacy Role",
  description: "Synthetic posting used to check which fields the recruiter API returns.",
  location: "Montreal, QC",
  category: "Engineering",
  workplaceType: "Remote",
  deadline: localDate(new Date(Date.now() + 30 * 86_400_000))
};

let dataDirectory: string;
beforeEach(() => { dataDirectory = mkdtempSync(join(tmpdir(), "careerconnect-owner-privacy-")); });
afterEach(() => rmSync(dataDirectory, { recursive: true, force: true }));

it("never returns ownerId from create, list or update", async () => {
  const app = createApp({ dataDirectory });
  const email = "privacy-recruiter@example.com";
  const recruiter = request.agent(app);
  await recruiter.post("/api/auth/register").send({ fullName: "Privacy Tester", email, password }).expect(201);
  expect(await new AuthStore(database()).assignRoleForSeed(email, "recruiter", "Synthetic Labs")).toBe(true);

  const created = await recruiter.post("/api/recruiter/jobs").send(posting).expect(201);
  expect(created.body).not.toHaveProperty("ownerId");
  expect(created.body).toMatchObject({ ...posting, companyName: "Synthetic Labs", applicantCount: 0 });

  const listed = await recruiter.get("/api/recruiter/jobs").expect(200);
  expect(listed.body).toHaveLength(1);
  expect(listed.body[0]).not.toHaveProperty("ownerId");

  const updated = await recruiter.patch(`/api/recruiter/jobs/${created.body.id}`).send({ title: "Renamed Privacy Role" }).expect(200);
  expect(updated.body).not.toHaveProperty("ownerId");
  expect(updated.body.title).toBe("Renamed Privacy Role");

  // Same set of fields on all three responses, so removing ownerId did not drop anything else.
  expect(Object.keys(listed.body[0]).sort()).toEqual(Object.keys(created.body).sort());
  expect(Object.keys(updated.body).sort()).toEqual(Object.keys(created.body).sort());
});
