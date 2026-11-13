import { FormEvent, useEffect, useState } from "react";
import { formatDeadline, jobsApi, type Filters, type Job, type JobResults } from "./jobsApi";
import { notificationsApi } from "../notifications/api";
import "./jobs.css";

const emptyFilters: Filters = { keyword: "", location: "", category: "" };
/** Applications integration may preventDefault() after accepting detail.jobId. */
export const APPLY_JOB_EVENT = "careerconnect:apply-job";
export function JobsPage({ onApply }: { onApply?: (jobId: string) => void } = {}) {
  const [draft, setDraft] = useState(emptyFilters);
  const [filters, setFilters] = useState(emptyFilters);
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [results, setResults] = useState<JobResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [reminder, setReminder] = useState<boolean | null>(null);
  const [reminderError, setReminderError] = useState("");
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [detailRetry, setDetailRetry] = useState(0);
  const [notice, setNotice] = useState("");

  // #93: whether the job seeker asked to be reminded before this posting's deadline.
  useEffect(() => {
    setReminder(null); setReminderError("");
    if (!job?.deadline) return;
    let current = true;
    notificationsApi.reminder(job.id).then(value => { if (current) setReminder(value.enabled); }).catch(() => undefined);
    return () => { current = false; };
  }, [job?.id, job?.deadline]);

  const toggleReminder = async () => {
    if (!job) return;
    setReminderError("");
    try {
      await notificationsApi.setReminder(job.id, !reminder);
      setReminder(!reminder);
    } catch (problem) {
      setReminderError(problem instanceof Error ? problem.message : "Could not update the reminder.");
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError(""); setResults(null);
    jobsApi.list(filters, page, controller.signal).then(value => {
      if (!controller.signal.aborted) setResults(value);
    }).catch(problem => {
      if (!controller.signal.aborted) setError(problem instanceof Error ? problem.message : "Could not load jobs.");
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filters, page, retry]);

  useEffect(() => {
    if (!selectedId) return;
    const controller = new AbortController();
    setDetailLoading(true); setJob(null); setDetailError(""); setNotice("");
    jobsApi.detail(selectedId, controller.signal).then(value => {
      if (!controller.signal.aborted) setJob(value);
    }).catch(problem => {
      if (!controller.signal.aborted) setDetailError(problem instanceof Error ? problem.message : "Could not load job details.");
    }).finally(() => { if (!controller.signal.aborted) setDetailLoading(false); });
    return () => controller.abort();
  }, [selectedId, detailRetry]);

  const search = (event: FormEvent) => {
    event.preventDefault(); setSelectedId(null); setPage(1); setFilters({ ...draft });
  };
  const apply = () => {
    if (!job || job.status !== "active") return;
    if (onApply) { onApply(job.id); return; }
    const accepted = !window.dispatchEvent(new CustomEvent(APPLY_JOB_EVENT, { detail: { jobId: job.id }, cancelable: true }));
    setNotice(accepted ? "Application flow opened for this job." : "The application flow is not available yet. No application has been submitted.");
  };
  return <main className="jobs-page">
    <header className="hero"><div><span className="eyebrow">CAREERCONNECT</span><h1>Find your next opportunity</h1><p>Search active jobs and explore the details before applying.</p></div></header>
    <form className="card jobs-filters" onSubmit={search} aria-label="Job filters">
      {(["keyword", "location", "category"] as const).map(field => <label key={field}>
        {field === "keyword" ? "Keyword" : field === "location" ? "Location" : "Category"}
        <input maxLength={field === "category" ? 80 : 120} value={draft[field]} onChange={event => setDraft(current => ({ ...current, [field]: event.target.value }))} />
      </label>)}
      <button className="primary" type="submit">Search jobs</button>
      <button type="button" onClick={() => { setDraft(emptyFilters); setFilters({ ...emptyFilters }); setPage(1); setSelectedId(null); }}>Clear filters</button>
    </form>
    <div className="grid jobs-content">
      <section className="card" aria-label="Job results" aria-busy={loading}>
        <h2>Job listings</h2>
        {loading && <p role="status">Loading jobs…</p>}
        {error && <div role="alert"><p>{error}</p><button onClick={() => setRetry(value => value + 1)}>Retry jobs</button></div>}
        {results && <><p role="status">{results.pagination.total} matching jobs</p>
          {results.jobs.length === 0 && <p className="empty">No jobs match your filters. Try another search or clear the filters.</p>}
          <ul className="jobs-list">{results.jobs.map(item => <li key={item.id}><article>
            <h3>{item.title}</h3><p>{item.companyName} · {item.location}</p><span className="tag">{item.category}</span>
            {item.deadline && <p className="job-deadline">Apply by {formatDeadline(item.deadline)}</p>}
            <button className="job-open" aria-pressed={selectedId === item.id} onClick={() => setSelectedId(item.id)}>View details for {item.title}</button>
          </article></li>)}</ul>
          {results.pagination.totalPages > 1 && <nav aria-label="Job result pages">
            <button disabled={page <= 1} onClick={() => { setSelectedId(null); setPage(value => value - 1); }}>Previous</button>
            <span>Page {page} of {results.pagination.totalPages}</span>
            <button disabled={page >= results.pagination.totalPages} onClick={() => { setSelectedId(null); setPage(value => value + 1); }}>Next</button>
          </nav>}
        </>}
      </section>
      <section className="card" aria-label="Job details" aria-busy={detailLoading}>
        <h2>Job details</h2>
        {!selectedId && <p>Select a job to see its details.</p>}
        {selectedId && detailLoading && <p role="status">Loading job details…</p>}
        {selectedId && detailError && <div role="alert"><p>{detailError}</p><button onClick={() => setDetailRetry(value => value + 1)}>Retry details</button></div>}
        {selectedId && job && !detailLoading && !detailError && <article><h3>{job.title}</h3><p>{job.companyName} · {job.location}</p>
          <p>{job.category}{job.workplaceType ? ` · ${job.workplaceType}` : ""}</p>
          {job.deadline && <p className="job-deadline">Apply by {formatDeadline(job.deadline)} (end of day, Montreal time)</p>}
          <h4>Description</h4><p className="job-description">{job.description}</p>
          <button className="primary" disabled={job.status !== "active"} onClick={apply}>Apply for this job</button>
          {job.deadline && reminder !== null && <p className="job-reminder">
            <button type="button" aria-pressed={reminder} onClick={() => void toggleReminder()}>
              {reminder ? "Reminder on: turn off" : "Remind me before the deadline"}
            </button>
            <small> You'll get an in-app notification the day before and on the deadline day.</small>
          </p>}
          {reminderError && <p role="alert">{reminderError}</p>}
          {job.status !== "active" && <p>This job is no longer accepting applications.</p>}
          {notice && <p role="status">{notice}</p>}
        </article>}
      </section>
    </div>
  </main>;
}
