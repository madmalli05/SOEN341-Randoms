import { useEffect, useState } from "react";
import { APPLICATION_STATUSES, type ApplicationStatus } from "../applications/api";
import { analyticsApi, type AnalyticsResponse, type Range } from "./api";
import "./analytics.css";

const ranges: Range[] = ["30d", "90d", "365d", "all"];
const rangeLabels = { "30d": "Last 30 days", "90d": "Last 90 days", "365d": "Last 365 days", all: "All time" };
const dateLabel = (date: string) => new Date(date).toLocaleString(undefined, { timeZone: "UTC", dateStyle: "medium", timeStyle: "short" });

export function AnalyticsPage() {
  const [range, setRange] = useState<Range>("30d");
  const [status, setStatus] = useState<ApplicationStatus | "">("");
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    analyticsApi.get(range, status, page, controller.signal).then(result => {
      if (!controller.signal.aborted) setData(result);
    }).catch(problem => {
      if (!controller.signal.aborted) setError(problem instanceof Error ? problem.message : "Could not load analytics.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [range, status, page, retry]);

  const resetResults = () => { setLoading(true); setData(null); setError(""); };
  const changeQuery = (nextRange: Range, nextStatus: ApplicationStatus | "", nextPage: number) => {
    if (nextRange === range && nextStatus === status && nextPage === page) return;
    resetResults(); setRange(nextRange); setStatus(nextStatus); setPage(nextPage);
  };

  return <main className="analytics-page">
    <header className="hero"><div><span className="eyebrow">YOUR SEARCH, IN PERSPECTIVE</span><h1>Application analytics</h1>
      <p>Explore your application history and how your search has developed over time.</p></div></header>
    <section className="card analytics-filters" aria-label="Analytics filters">
      <label>Date range<select value={range} onChange={event => { changeQuery(event.target.value as Range, status, 1); }}>
        {ranges.map(value => <option key={value} value={value}>{rangeLabels[value]}</option>)}
      </select></label>
      <label>Current status<select value={status} onChange={event => { changeQuery(range, event.target.value as ApplicationStatus | "", 1); }}>
        <option value="">All statuses</option>{APPLICATION_STATUSES.map(value => <option key={value}>{value}</option>)}
      </select></label>
      <button type="button" onClick={() => { changeQuery("all", "", 1); }}>Clear filters — show all</button>
    </section>
    <p className="analytics-definition">Dates and buckets use UTC. Filters apply to every total, timeline bucket and history entry. Status counts describe current status; the timeline counts submissions.</p>
    <section aria-label="Analytics results" aria-busy={loading}>
      {loading && <p role="status">Loading application analytics…</p>}
      {error && <div className="card" role="alert"><p>{error}</p><button type="button" onClick={() => { resetResults(); setRetry(value => value + 1); }}>Retry analytics</button></div>}
      {data && <>
        <section className="card analytics-total" aria-label="Filtered application total">
          <div><h2>Total applications</h2><p>Within the selected date range and current status</p></div>
          <strong className="analytics-number">{data.total}</strong>
        </section>
        {data.total === 0 && <p className="card" role="status">No applications match these filters. Choose another range or clear filters to see your full history.</p>}
        <div className="grid analytics-panels">
          <section className="card" aria-labelledby="status-title"><h2 id="status-title">Current status breakdown</h2>
            <dl className="analytics-statuses">{APPLICATION_STATUSES.map(value => <div key={value}><dt>{value}</dt><dd>{data.counts[value]}</dd></div>)}</dl>
          </section>
          <section className="card" aria-labelledby="timeline-title"><h2 id="timeline-title">Applications submitted over time</h2>
            <p>{data.bucket === "day" ? "Daily" : "Monthly"} buckets · UTC · zero buckets included</p>
            <div className="analytics-timeline" role="region" aria-label="Submission timeline" tabIndex={0}>
              <table><caption>Submission counts per {data.bucket} (UTC)</caption><thead><tr><th scope="col">{data.bucket === "day" ? "Date" : "Month"}</th><th scope="col">Applications</th></tr></thead>
                <tbody>{data.timeline.map(point => <tr key={point.date}><th scope="row">{data.bucket === "month" ? point.date.slice(0, 7) : point.date}</th><td><span className="analytics-bar" style={{ width: `${data.total ? point.count / data.total * 100 : 0}%` }} aria-hidden="true" />{point.count}</td></tr>)}</tbody>
              </table>
            </div>
          </section>
        </div>
        <section className="card analytics-history" aria-labelledby="history-title"><h2 id="history-title">Application history</h2>
          <p>Most recent first · up to {data.history.pageSize} applications per page · dates in UTC</p>
          <ul className="analytics-history-list">{data.history.applications.map(application => <li key={application.id}>
            <article><h3>{application.jobTitle}</h3><p>{application.companyName}</p>
              <p>Submitted <time dateTime={application.submittedAt}>{dateLabel(application.submittedAt)} UTC</time> · <strong>{application.status}</strong></p>
              <details><summary>Status history for {application.jobTitle}</summary>
                {application.history.length ? <ol>{application.history.map((entry, index) => <li key={index}>{entry.status} · {dateLabel(entry.changedAt)} UTC</li>)}</ol> : <p>No status events recorded.</p>}
              </details>
            </article>
          </li>)}</ul>
          {data.total > 0 && data.history.applications.length === 0 && <p>No entries on this page. Return to a previous page.</p>}
          {data.history.totalPages > 1 && <nav aria-label="Application history pages">
            <button type="button" disabled={page <= 1} onClick={() => changeQuery(range, status, page - 1)}>Previous history page</button>
            <span role="status">Page {page} of {data.history.totalPages}</span>
            <button type="button" disabled={page >= data.history.totalPages} onClick={() => changeQuery(range, status, page + 1)}>Next history page</button>
          </nav>}
        </section>
        <p className="analytics-definition">Snapshot as of {dateLabel(data.asOf)} UTC. Last {range === "all" ? "all time" : range.slice(0, -1) + " UTC calendar days"}; today is included. Future submissions are excluded.</p>
      </>}
    </section>
  </main>;
}
