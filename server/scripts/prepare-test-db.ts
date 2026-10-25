import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error("TEST_DATABASE_URL is required. Refusing to reset an unspecified database.");
const databaseName = new URL(testUrl).pathname.replace(/^\//, "");
if (!databaseName.endsWith("_test")) throw new Error(`Refusing to reset '${databaseName}'; test database names must end in _test.`);
if (process.env.DATABASE_URL && new URL(process.env.DATABASE_URL).href === new URL(testUrl).href) {
  throw new Error("Refusing to reset because TEST_DATABASE_URL and DATABASE_URL identify the same database.");
}

const migrationsDirectory = new URL("../prisma/migrations/", import.meta.url);
const migrationDirectories = (await readdir(migrationsDirectory, { withFileTypes: true }))
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort();
if (!migrationDirectories.length) throw new Error("No committed Prisma migrations were found.");

const db = new pg.Pool({ connectionString: testUrl, max: 1 });
try {
  await db.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
  for (const directory of migrationDirectories) {
    const sql = await readFile(new URL(`${directory}/migration.sql`, migrationsDirectory), "utf8");
    await db.query(sql);
  }
} finally {
  await db.end();
}
console.log(`Prepared isolated PostgreSQL test database '${databaseName}' from all committed Prisma migrations.`);
