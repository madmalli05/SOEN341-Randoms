import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

export type Profile = {
  fullName: string;
  headline: string;
  location: string;
  skills: string[];
  updatedAt: string;
};

export type ResumeVersion = {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
};

export type ResumeRecord = ResumeVersion & {
  id: string;
  currentVersionId: string;
  versions: ResumeVersion[];
  deletedAt?: string;
};

type UserState = { profile: Profile; resumes: ResumeRecord[] };
const defaultProfile = (fullName: string): Profile => ({
  fullName,
  headline: "",
  location: "",
  skills: [],
  updatedAt: new Date().toISOString()
});

const safeName = (name: string) => name.replace(/[\\/\0-\x1f\x7f]/g, "_").slice(0, 180) || "resume";
const isOpaqueId = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

/** Durable, per-account storage for the profile/resume feature.
 * Resume bytes are written to generated paths; original names are metadata only.
 */
export const createUserStore = (userId: string, fullName: string, dataDirectory = resolve(process.env.CAREERCONNECT_DATA_DIR ?? "data", "profile-resume")) => {
  const userDirectory = join(dataDirectory, "users", userId);
  const resumeDirectory = join(userDirectory, "resumes");
  const statePath = join(userDirectory, "state.json");
  mkdirSync(resumeDirectory, { recursive: true, mode: 0o700 });

  let state: UserState = existsSync(statePath)
    ? JSON.parse(readFileSync(statePath, "utf8")) as UserState
    : { profile: defaultProfile(fullName), resumes: [] };

  // Multipart requests may construct stores before another request commits.
  // Refresh at the synchronous mutation boundary to avoid overwriting that commit.
  const refresh = () => {
    if (existsSync(statePath)) state = JSON.parse(readFileSync(statePath, "utf8")) as UserState;
  };

  const persist = (next: UserState) => {
    mkdirSync(userDirectory, { recursive: true, mode: 0o700 });
    const temporaryPath = `${statePath}.${randomUUID()}.tmp`;
    writeFileSync(temporaryPath, JSON.stringify(next), { mode: 0o600 });
    try {
      renameSync(temporaryPath, statePath);
      state = next;
    } catch (error) {
      rmSync(temporaryPath, { force: true });
      throw error;
    }
  };

  const versionPath = (resumeId: string, versionId: string) => {
    if (!isOpaqueId(resumeId) || !isOpaqueId(versionId)) return null;
    return join(resumeDirectory, resumeId, `${versionId}.blob`);
  };

  const writeVersion = (resumeId: string, versionId: string, bytes: Buffer) => {
    const path = versionPath(resumeId, versionId);
    if (!path) throw new Error("Invalid resume identifier.");
    const directory = join(resumeDirectory, resumeId);
    mkdirSync(directory, { recursive: true, mode: 0o700 });
    const temporaryPath = `${path}.${randomUUID()}.tmp`;
    writeFileSync(temporaryPath, bytes, { mode: 0o600 });
    try {
      renameSync(temporaryPath, path);
    } catch (error) {
      rmSync(temporaryPath, { force: true });
      throw error;
    }
    return path;
  };

  const versionFrom = (file: Express.Multer.File): ResumeVersion => ({
    id: randomUUID(),
    originalName: safeName(file.originalname),
    mimeType: file.mimetype,
    size: file.size,
    uploadedAt: new Date().toISOString()
  });

  const publicRecord = (record: ResumeRecord): ResumeRecord => {
    const { deletedAt: _deletedAt, ...visible } = record;
    return { ...visible, versions: visible.versions.map((version) => ({ ...version })) };
  };

  return {
    profileStore: {
      get: () => ({ ...state.profile, skills: [...state.profile.skills] }),
      update: (next: Omit<Profile, "updatedAt">): Profile => {
        refresh();
        const profile = { ...next, skills: [...next.skills], updatedAt: new Date().toISOString() };
        persist({ ...state, profile });
        return { ...profile, skills: [...profile.skills] };
      }
    },
    resumeStore: {
      list: () => state.resumes.filter((resume) => !resume.deletedAt).map(publicRecord),
      add: (file: Express.Multer.File): ResumeRecord => {
        refresh();
        const version = versionFrom(file);
        const id = randomUUID();
        const path = writeVersion(id, version.id, file.buffer);
        const record: ResumeRecord = { ...version, id, currentVersionId: version.id, versions: [version] };
        try {
          persist({ ...state, resumes: [record, ...state.resumes] });
        } catch (error) {
          rmSync(path, { force: true });
          throw error;
        }
        return publicRecord(record);
      },
      replace: (id: string, file: Express.Multer.File): ResumeRecord | null => {
        refresh();
        const current = state.resumes.find((resume) => resume.id === id && !resume.deletedAt);
        if (!current) return null;
        const version = versionFrom(file);
        const path = writeVersion(id, version.id, file.buffer);
        const updated: ResumeRecord = {
          ...current,
          ...version,
          id: current.id,
          currentVersionId: version.id,
          versions: [...current.versions, version]
        };
        try {
          persist({ ...state, resumes: state.resumes.map((resume) => resume.id === id ? updated : resume) });
        } catch (error) {
          rmSync(path, { force: true });
          throw error;
        }
        return publicRecord(updated);
      },
      getVersion: (id: string, versionId: string) => {
        const record = state.resumes.find((resume) => resume.id === id && !resume.deletedAt);
        const version = record?.versions.find((candidate) => candidate.id === versionId);
        const path = versionPath(id, versionId);
        if (!record || !version || !path || !existsSync(path)) return null;
        return { version: { ...version }, content: readFileSync(path) };
      },
      remove: (id: string): boolean => {
        refresh();
        const current = state.resumes.find((resume) => resume.id === id && !resume.deletedAt);
        if (!current) return false;
        const updated = { ...current, deletedAt: new Date().toISOString() };
        persist({ ...state, resumes: state.resumes.map((resume) => resume.id === id ? updated : resume) });
        // Keep version bytes and metadata for application references. They are not listed to the owner.
        return true;
      }
    }
  };
};

