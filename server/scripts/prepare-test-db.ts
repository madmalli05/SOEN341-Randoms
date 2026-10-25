import { readFile } from "node:fs/promises";
import pg from "pg";

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error("TEST_DATABASE_URL is required. Refusing to reset an unspecified database.");
const databaseName = new URL(testUrl).pathname.replace(/^\//, "");
if (!databaseName.endsWith("_test")) throw new Error(`Refusing to reset '${databaseName}'; test database names must end in _test.`);

const migration = await readFile(new URL("../prisma/migrations/20261022230000_initial_foundation/migration.sql", import.meta.url), "utf8");
const db = new pg.Pool({ connectionString: testUrl, max: 1 });
await db.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
await db.query(migration);
await db.end();
console.log(`Prepared isolated PostgreSQL test database '${databaseName}'.`);
