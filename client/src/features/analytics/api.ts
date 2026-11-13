import type { AnalyticsResponse } from "../../../../server/src/repositories/applicationAnalytics";
import type { ApplicationStatus } from "../applications/api";
export type { AnalyticsResponse };
export type Range = AnalyticsResponse["range"];
export const analyticsApi = {
  async get(range: Range, status: ApplicationStatus | "", page: number, signal: AbortSignal): Promise<AnalyticsResponse> {
    const query = new URLSearchParams({ range, page: String(page) });
    if (status) query.set("status", status);
    const response = await fetch(`/api/applications/analytics?${query}`, { signal });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error ?? "Could not load analytics. Please try again.");
    return body;
  }
};
