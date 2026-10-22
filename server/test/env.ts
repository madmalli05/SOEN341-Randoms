const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error("TEST_DATABASE_URL is required for server integration tests.");
if (!new URL(testUrl).pathname.replace(/^\//, "").endsWith("_test")) {
  throw new Error("TEST_DATABASE_URL must name a database ending in _test.");
}
process.env.DATABASE_URL = testUrl;
process.env.NODE_ENV = "test";
