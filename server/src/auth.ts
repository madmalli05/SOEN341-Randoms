import { randomBytes, randomUUID, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { createUserStore } from "./store.js";

const derive = promisify(scrypt);
export type UserRole = "job_seeker" | "recruiter";
type Account = { id: string; fullName: string; email: string; salt: string; hash: string; role: UserRole; companyName?: string };
export type AuthenticatedUser = Pick<Account, "id" | "fullName" | "email" | "role" | "companyName">;

declare global {
  namespace Express {
    interface Locals {
      account: AuthenticatedUser;
      stores: ReturnType<typeof createUserStore>;
    }
  }
}

export const publicUser = ({ id, fullName, email, role, companyName }: Account) => ({
  id, fullName, email, role,
  ...(companyName ? { companyName } : {})
});
export class AuthStore {
  private accounts: Account[] = [];
  private sessions = new Map<string, { userId: string; expires: number }>();
  constructor(private file: string | null = process.env.NODE_ENV === "test" ? null : resolve(process.env.CAREERCONNECT_DATA_DIR ?? "data", "accounts.json")) {
    if (file && existsSync(file)) {
      const accounts = JSON.parse(readFileSync(file, "utf8")) as (Omit<Account, "role"> & Partial<Pick<Account, "role">>)[];
      this.accounts = accounts.map(account => ({
        ...account,
        role: account.role === "recruiter" ? "recruiter" : "job_seeker"
      }));
    }
  }
  private persist(accounts: Account[]) {
    if (!this.file) return;
    mkdirSync(dirname(this.file), { recursive: true, mode: 0o700 });
    writeFileSync(this.file + ".tmp", JSON.stringify(accounts), { mode: 0o600 });
    renameSync(this.file + ".tmp", this.file);
  }
  async register(fullName: string, email: string, password: string, role: UserRole = "job_seeker", companyName?: string) {
    const salt = randomBytes(16).toString("hex");
    const hash = (await derive(password, salt, 64) as Buffer).toString("hex");
    // Check after hashing too: simultaneous requests must not create duplicate accounts.
    if (this.accounts.some(a => a.email === email)) return null;
    const account = { id: randomUUID(), fullName, email, salt, hash, role, ...(companyName ? { companyName } : {}) };
    const next = [...this.accounts, account];
    this.persist(next);
    this.accounts = next;
    return account;
  }
  assignRoleForSeed(email: string, role: UserRole, companyName?: string): boolean {
    const account = this.accounts.find(item => item.email === email.trim().toLowerCase());
    if (!account) return false;
    const normalizedCompanyName = companyName?.trim();
    if (role === "recruiter" && (!normalizedCompanyName || normalizedCompanyName.length > 120)) return false;
    const next = this.accounts.map(item => {
      if (item.id !== account.id) return item;
      if (role === "job_seeker") {
        const { companyName: _companyName, ...jobSeeker } = item;
        return { ...jobSeeker, role };
      }
      return { ...item, role, companyName: normalizedCompanyName };
    });
    this.persist(next);
    this.accounts = next;
    return true;
  }
  async login(email: string, password: string) {
    const account = this.accounts.find(a => a.email === email);
    const hash = await derive(password, account?.salt ?? "missing-account-dummy-salt", 64) as Buffer;
    return account && timingSafeEqual(hash, Buffer.from(account.hash, "hex")) ? account : null;
  }
  session(userId: string) {
    const now = Date.now();
    for (const [key, session] of this.sessions) if (session.expires <= now) this.sessions.delete(key);
    const token = randomBytes(32).toString("hex");
    this.sessions.set(this.key(token), { userId, expires: now + 8 * 60 * 60 * 1000 });
    return token;
  }
  private key(token: string) { return createHash("sha256").update(token).digest("hex"); }
  user(token: string) {
    const session = this.sessions.get(this.key(token));
    if (!session || session.expires <= Date.now()) { this.logout(token); return undefined; }
    return this.accounts.find(a => a.id === session.userId);
  }
  logout(token: string) { this.sessions.delete(this.key(token)); }
}
