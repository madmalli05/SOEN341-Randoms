import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error("TEST_DATABASE_URL is required. Refusing to reset an unspecified database.");
const databaseName = new URL(testUrl).pathname.replace(/^\//, "");
if (!databaseName.endsWith("_test")) throw new Error(`Refusing to reset '${databaseName}'; test database names must end in _test.`);

// Apply every migration in name (timestamp) order, the same order `prisma migrate deploy` uses.
const migrationsDirectory = new URL("../prisma/migrations/", import.meta.url);
const migrations = (await readdir(migrationsDirectory, { withFileTypes: true }))
  .filter(entry => entry.isDirectory())
  .map(entry => entry.name)
  .sort();
const db = new pg.Pool({ connectionString: testUrl, max: 1 });
await db.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
for (const name of migrations) {
  await db.query(await readFile(new URL(`${name}/migration.sql`, migrationsDirectory), "utf8"));
}
await db.end();
console.log(`Prepared isolated PostgreSQL test database '${databaseName}' with ${migrations.length} migration(s).`);
