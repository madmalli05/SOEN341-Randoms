import { randomUUID } from "node:crypto";

export type Profile = {
  fullName: string;
  headline: string;
  location: string;
  skills: string[];
  updatedAt: string;
};

export type ResumeRecord = {
  id: string;
  originalName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
};

const initialProfile = (): Profile => ({
  fullName: "Demo Job Seeker",
  headline: "Computer Engineering Student",
  location: "Montreal, QC",
  skills: ["TypeScript", "Git"],
  updatedAt: new Date().toISOString()
});

let profile = initialProfile();
let resumes: ResumeRecord[] = [];

export const profileStore = {
  get: () => profile,
  update: (next: Omit<Profile, "updatedAt">): Profile => {
    profile = { ...next, updatedAt: new Date().toISOString() };
    return profile;
  }
};

export const resumeStore = {
  list: () => [...resumes],
  add: (file: Express.Multer.File): ResumeRecord => {
    const record: ResumeRecord = {
      id: randomUUID(),
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      uploadedAt: new Date().toISOString()
    };
    resumes = [record, ...resumes];
    return record;
  },
  remove: (id: string): boolean => {
    const before = resumes.length;
    resumes = resumes.filter((resume) => resume.id !== id);
    return resumes.length < before;
  }
};

export const resetDemoData = (): void => {
  profile = initialProfile();
  resumes = [];
};
