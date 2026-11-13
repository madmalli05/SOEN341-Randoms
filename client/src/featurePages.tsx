/// <reference types="vite/client" />
import { ComponentType, lazy } from "react";
import type { FeaturePages } from "./App";

// Vite includes only pages actually present in this branch. Owners keep their pages.
// Keep this browser entry separate from App so shell tests can inject fixture pages.
const modules = import.meta.glob<Record<string, ComponentType>>([
  "./features/jobs/JobsPage.tsx",
  "./features/analytics/AnalyticsPage.tsx",
  "./features/applications/ApplicationsPage.tsx",
  "./features/recruiter/RecruiterDashboard.tsx",
  "./features/notifications/NotificationsPage.tsx"
]);

export function assembleFeaturePages(loaders: Record<string, () => Promise<Record<string, ComponentType>>>): FeaturePages {
  const pages: FeaturePages = {};
  const entries = [
    ["analytics", "./features/analytics/AnalyticsPage.tsx", "AnalyticsPage"],
    ["jobs", "./features/jobs/JobsPage.tsx", "JobsPage"],
    ["applications", "./features/applications/ApplicationsPage.tsx", "ApplicationsPage"],
    ["recruiter", "./features/recruiter/RecruiterDashboard.tsx", "RecruiterDashboard"],
    ["notifications", "./features/notifications/NotificationsPage.tsx", "NotificationsPage"]
  ] as const;
  for (const [key, path, name] of entries) {
    const load = loaders[path];
    if (load) pages[key] = lazy(async () => {
      const module = await load();
      const page = module[name] ?? module.default;
      if (!page) throw new Error(`Missing ${name} export in ${path}`);
      return { default: page };
    });
  }
  return pages;
}

export const featurePages = assembleFeaturePages(modules);
