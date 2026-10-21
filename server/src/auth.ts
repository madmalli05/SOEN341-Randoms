import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { Database } from "./database.js";
import type { createUserStore } from "./store.js";

const derive = promisify(scrypt);
export type UserRole = "job_seeker" | "recruiter";
export type AuthenticatedUser = {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  companyName?: string;
};
type AccountRow = {
  id: string;
  email: string;
  fullName: string;
  passwordSalt: string;
  passwordHash: string;
  role: UserRole;
  companyName: string | null;
};

declare global {
  namespace Express {
    interface Locals {
      account: AuthenticatedUser;
      stores: ReturnType<typeof createUserStore>;
    }
  }
}

const accountColumns = `id, email, "fullName", "passwordSalt", "passwordHash", role, "companyName"`;
const publicAccount = (row: AccountRow): AuthenticatedUser => ({
  id: row.id,
  email: row.email,
  fullName: row.fullName,
  role: row.role,
  ...(row.companyName ? { companyName: row.companyName } : {})
});
export const publicUser = (account: AuthenticatedUser) => ({ ...account });

export class AuthStore {
  constructor(private readonly db: Database) {}

  async register(fullName: string, email: string, password: string, role: UserRole = "job_seeker", companyName?: string): Promise<AuthenticatedUser | null> {
    const normalizedCompanyName = companyName?.trim();
    if (role === "recruiter" && !normalizedCompanyName) throw new Error("Recruiter accounts require a company name.");
    const salt = randomBytes(16).toString("hex");
    const hash = (await derive(password, salt, 64) as Buffer).toString("hex");
    const client = await this.db.connect();
    try {
      await client.query("BEGIN");
      const inserted = await client.query<AccountRow>(
        `INSERT INTO "User" (id, email, "fullName", "passwordSalt", "passwordHash", role, "companyName", "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, $3, $4, $5::"UserRole", $6, NOW(), NOW())
         ON CONFLICT (email) DO NOTHING RETURNING ${accountColumns}`,
        [email, fullName, salt, hash, role, normalizedCompanyName ?? null]
      );
      const account = inserted.rows[0];
      if (!account) {
        await client.query("ROLLBACK");
        return null;
      }
      await client.query(
        `INSERT INTO "Profile" (id, "userId", "fullName", headline, location, skills, "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, $2, '', '', ARRAY[]::text[], NOW(), NOW())`,
        [account.id, fullName]
      );
      await client.query("COMMIT");
      return publicAccount(account);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }

  async assignRoleForSeed(email: string, role: UserRole, companyName?: string): Promise<boolean> {
    const normalizedCompanyName = companyName?.trim() || null;
    if (role === "recruiter" && !normalizedCompanyName) return false;
    const result = await this.db.query(
      `UPDATE "User" SET role = $2::"UserRole", "companyName" = $3, "updatedAt" = NOW()
       WHERE email = $1`,
      [email.trim().toLowerCase(), role, normalizedCompanyName]
    );
    return Boolean(result.rowCount);
  }

  async login(email: string, password: string): Promise<AuthenticatedUser | null> {
    const result = await this.db.query<AccountRow>(`SELECT ${accountColumns} FROM "User" WHERE email = $1`, [email]);
    const account = result.rows[0];
    const hash = await derive(password, account?.passwordSalt ?? "missing-account-dummy-salt", 64) as Buffer;
    if (!account || !timingSafeEqual(hash, Buffer.from(account.passwordHash, "hex"))) return null;
    return publicAccount(account);
  }

  async session(userId: string): Promise<string> {
    const token = randomBytes(32).toString("hex");
    await this.db.query(
      `INSERT INTO "Session" ("tokenHash", "userId", "expiresAt", "createdAt") VALUES ($1, $2, NOW() + INTERVAL '8 hours', NOW())`,
      [this.key(token), userId]
    );
    return token;
  }

  async user(token: string): Promise<AuthenticatedUser | undefined> {
    if (!token) return undefined;
    const result = await this.db.query<AccountRow>(
      `SELECT u.id, u.email, u."fullName", u."passwordSalt", u."passwordHash", u.role, u."companyName"
       FROM "Session" s JOIN "User" u ON u.id = s."userId"
       WHERE s."tokenHash" = $1 AND s."expiresAt" > NOW()`,
      [this.key(token)]
    );
    if (!result.rows[0]) {
      await this.logout(token);
      return undefined;
    }
    return publicAccount(result.rows[0]);
  }

  async logout(token: string): Promise<void> {
    if (token) await this.db.query(`DELETE FROM "Session" WHERE "tokenHash" = $1`, [this.key(token)]);
  }

  private key(token: string) { return createHash("sha256").update(token).digest("hex"); }
}
