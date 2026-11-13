import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";

// Local runs: the db:test:prepare script loads the repository .env with
// --env-file-if-exists, but Jest does not, so every suite failed the guard below
// on a correctly configured machine. Read ../.env (Jest's working directory is
// server/) only when TEST_DATABASE_URL is not already set; CI sets it explicitly.
// Values are copied into this test file's own process.env (Jest gives each test
// file a separate copy), and variables that are already set are never overridden.
// The _test guard below still refuses any non-test database.
if (!process.env.TEST_DATABASE_URL && existsSync("../.env")) {
  for (const [key, value] of Object.entries(parseEnv(readFileSync("../.env", "utf8")))) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error("TEST_DATABASE_URL is required for server integration tests.");
if (!new URL(testUrl).pathname.replace(/^\//, "").endsWith("_test")) {
  throw new Error("TEST_DATABASE_URL must name a database ending in _test.");
}
process.env.DATABASE_URL = testUrl;
// Never let tests reach the real AI provider with a developer's key from .env; AI tests set a placeholder and mock fetch.
delete process.env.GEMINI_API_KEY;
delete process.env.GEMINI_MODEL;
process.env.NODE_ENV = "test";
