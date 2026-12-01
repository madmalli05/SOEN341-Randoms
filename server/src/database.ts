import pg from "pg";

const { Pool, types } = pg;
export type Database = pg.Pool;

// Timestamp columns are `timestamp(3)` without a time zone, and the code treats every stored value as UTC. Two settings make
// that true on any machine, including a database server that runs in local time (for example Homebrew PostgreSQL on a Mac
// set to Eastern time):
//   1. each connection writes in UTC (see `options` below), so NOW() and column defaults store UTC;
//   2. node-postgres reads `timestamp` values as UTC, not as the Node process's local time.
// Limit: this changes how every pg client in the process reads `timestamp` (not `timestamptz`), which is what this app wants.
types.setTypeParser(types.builtins.TIMESTAMP, (value: string) => new Date(`${value.replace(" ", "T")}Z`));

let sharedDatabase: Database | undefined;

export const createDatabase = (connectionString = process.env.DATABASE_URL): Database => {
  if (!connectionString) throw new Error("DATABASE_URL is required.");
  return new Pool({ connectionString, max: process.env.NODE_ENV === "test" ? 4 : 10, options: "-c timezone=UTC" });
};

export const database = (): Database => {
  sharedDatabase ??= createDatabase();
  return sharedDatabase;
};

export const closeDatabase = async () => {
  if (sharedDatabase) await sharedDatabase.end();
  sharedDatabase = undefined;
};
