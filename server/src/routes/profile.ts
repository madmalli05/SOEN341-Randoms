import { Router } from "express";
import { z } from "zod";

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  headline: z.string().trim().min(2).max(120),
  location: z.string().trim().min(2).max(100),
  skills: z.array(z.string().trim().min(1).max(40)).max(20)
});

export const profileRouter = Router();

profileRouter.get("/", async (_request, response) => {
  response.json(await response.locals.stores.profileStore.get());
});

profileRouter.put("/", async (request, response) => {
  const parsed = profileSchema.safeParse(request.body);
  if (!parsed.success) {
    response.status(400).json({
      error: "Please correct the profile fields.",
      details: parsed.error.issues.map((issue) => issue.message)
    });
    return;
  }
  response.json(await response.locals.stores.profileStore.update(parsed.data));
});
