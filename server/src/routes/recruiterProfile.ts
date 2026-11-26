import { Router } from "express";
import { z } from "zod";

// Sprint 4 (Haroune, account and profile foundation): the professional profile for recruiter accounts.
// It reuses the Profile row every account already has. The company is read from the server-side account and is
// never accepted from the request, so a recruiter cannot change the company that their postings are published under.
const recruiterProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  headline: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(100)
}).strict();

const view = (profile: { fullName: string; headline: string; location: string }, companyName: string | null) => ({
  fullName: profile.fullName,
  headline: profile.headline,
  location: profile.location,
  companyName
});

export const recruiterProfileRouter = Router();

recruiterProfileRouter.get("/", async (_request, response) => {
  const profile = await response.locals.stores.profileStore.get();
  response.json(view(profile, response.locals.account.companyName ?? null));
});

recruiterProfileRouter.put("/", async (request, response) => {
  const parsed = recruiterProfileSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: "Please correct the profile fields.",
      details: parsed.error.issues.map((issue) => issue.message)
    });
    return;
  }
  const current = await response.locals.stores.profileStore.get();
  // Recruiter profiles have no skills; keep whatever is stored rather than resetting it.
  const saved = await response.locals.stores.profileStore.update({ ...parsed.data, skills: current.skills });
  response.json(view(saved, response.locals.account.companyName ?? null));
});
