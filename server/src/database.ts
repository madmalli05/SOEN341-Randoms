import pg from "pg";

const { Pool } = pg;
export type Database = pg.Pool;

let sharedDatabase: Database | undefined;

export const createDatabase = (connectionString = process.env.DATABASE_URL): Database => {
  if (!connectionString) throw new Error("DATABASE_URL is required.");
  return new Pool({ connectionString, max: process.env.NODE_ENV === "test" ? 4 : 10 });
};

export const database = (): Database => {
  sharedDatabase ??= createDatabase();
  return sharedDatabase;
};

export const closeDatabase = async () => {
  if (sharedDatabase) await sharedDatabase.end();
  sharedDatabase = undefined;
};
