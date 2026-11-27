# Application analytics and history — #96 / US-10

Owner: Amal Farhane (@Magnolias-ui). Data/service coordination: Soudabeh (#93); navigation/integration: Tudor (#97). Contract posted in #96 for review; no teammate approval is inferred. The supplied CareerConnect Sprint 3 brief requires job-seeker history, status breakdown and submissions over time. This feature implements that scope using the existing five statuses and persisted application/status-event tables.

## Additive API contract

`GET /api/applications/analytics?range=30d|90d|365d|all&status=Under%20Review&page=1`

Authenticated job seekers only (401 logged out; 403 recruiter). Defaults: `range=30d`, no status filter, `page=1`. Unknown query fields, unsupported status/range and invalid pages return 400. Page must be an integer from 1 to 1,000,000. Candidate identity comes exclusively from the authenticated session. Static `/analytics` is registered before the existing `/:id` route. Existing application list/detail/submission/status contracts are unchanged.

The client imports the response as a TypeScript-only type from `server/src/repositories/applicationAnalytics.ts`; no server code or credentials are bundled at runtime. Status choices reuse the existing client application model. No schema migration or new dependency is required.

```typescript
{
  range: "30d" | "90d" | "365d" | "all";
  status: "Applied" | "Under Review" | "Interview" | "Offered" | "Rejected" | null;
  timezone: "UTC";
  bucket: "day" | "month";
  from: string | null; // inclusive start; null for all time
  asOf: string; // inclusive snapshot instant; future submissions excluded
  total: number;
  counts: { Applied: number; "Under Review": number; Interview: number; Offered: number; Rejected: number };
  timeline: Array<{ date: string; count: number }>; // YYYY-MM-DD, month uses first day
  history: { page: number; pageSize: 20; totalPages: number; applications: Array<{
    id: string; jobId: string; jobTitle: string; companyName: string;
    submittedAt: string; status: string;
    history: Array<{ status: string; changedAt: string }>;
  }> };
}
```

## Metric and timezone definitions

- `total`: applications submitted by this account within the range, with the selected **current** status, if any. Every status key is always present, including zero. Status filter applies to all metrics and history, not just the table. Status-event counts are not submission counts.
- 30d/90d: today plus the previous 29/89 UTC calendar days, daily buckets, starting at 00:00 UTC. 365d: today plus 364 preceding UTC calendar days, monthly buckets. This is not a rolling-hour interval. First/last months can be partial.
- `all`: all owned submissions through `asOf`, monthly buckets beginning with the earliest matching month. With no matches, return the current month with count zero. Every interior bucket is returned, including zero months/days. Counts sum to the filtered total.
- Existing Prisma/PostgreSQL `TIMESTAMP(3)` values are stored/interpreted as UTC. The query formats/buckets these stored UTC values explicitly and converts range bounds from UTC instants; it does not depend on the PostgreSQL session timezone. History is displayed in UTC, avoiding browser locale date-boundary changes.
- One SQL statement uses a materialized filtered dataset for totals, buckets and history, ensuring a consistent response during concurrent updates. Different page requests are fresh snapshots; they are not a persistent cursor across later mutations.
- History is ordered by submission descending, then ID ascending, capped at 20 rows per response. Metrics include **all** filtered rows regardless of page. Page changes use the same filters; filter changes reset to page 1. Out-of-range pages return empty history with intact totals. Clear filters selects all time/all statuses.
- Only job/company, submission/current status and minimal status-event details are returned. No resume bytes/metadata, candidate identity, cover letter, status actor IDs or cross-account aggregate is returned. Responses are private/no-store. Parameterized SQL and authenticated candidate scoping apply to every dataset.

## Calendar rules across features

Analytics uses UTC calendar days/months and displays history in UTC, with the range and zero-filled bucket rules above. Job deadlines and their reminders instead use Montreal calendar days (`America/Toronto`), including daylight-saving changes; a deadline accepts applications through the end of its local day. Do not reinterpret analytics buckets as Montreal dates.

## UI and acceptance

Analytics is a separate lazy page in the existing candidate workspace; recruiter navigation, authentication, Apply handoff, loading boundaries and error boundaries are preserved. It provides labeled filters, current-status counts, a keyboard-scrollable timeline table with exact counts, expandable history and page controls. The responsive layout stacks panels below 700px. All values come from the endpoint; no demo totals. Superseded requests are aborted and ignored; loading hides stale metrics, API failures offer retry. Empty results still show zero metrics.

Acceptance specification: see [analytics demo and checks](ANALYTICS_DEMO.md). Executed automated coverage: `server/test/application-analytics.test.ts`, `client/src/features/analytics/AnalyticsPage.test.tsx`, existing navigation/Apply/auth regression suites. Actual final commands/results and browser evidence are recorded in the PR and personal Sprint 3 AI log, not inferred from this specification.

## Non-goals and limits

No submission/status mutation, notifications, recruiter analytics, AI advice, acceptance approval, new auth policy or schema rewrite. No numeric human hours or personal reflection has been supplied. Large history is paginated; timeline rendering is bounded by scroll height but spans the entire selected date range. Extremely long all-time histories are not separately load-tested. Independent teammate review and merged-main acceptance remain required; #96 stays open.
