import { closeDatabase, database } from "../src/database.js";

beforeEach(async () => {
  await database().query(`TRUNCATE TABLE "ApplicationStatusEvent", "Application", "Job", "ResumeVersion", "Resume", "Session", "Profile", "User" CASCADE`);
});

afterAll(async () => {
  await closeDatabase();
});
