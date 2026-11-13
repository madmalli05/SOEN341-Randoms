-- #91: last local day (America/Toronto, i.e. Montreal time) on which a posting accepts applications.
-- Nullable so postings created before Sprint 3 keep their current behaviour (no deadline).
ALTER TABLE "Job" ADD COLUMN "deadline" DATE;
CREATE INDEX "Job_status_deadline_idx" ON "Job"("status", "deadline");
