import { FormEvent, useEffect, useRef, useState } from "react";
import { api, type ResumeRecord } from "../../api";
import { formatDeadline, jobsApi, type Filters, type Job, type JobResults, type MatchPreview, type MatchSuggestions } from "./jobsApi";
import { notificationsApi } from "../notifications/api";
import "./jobs.css";

const emptyFilters: Filters = { keyword: "", location: "", category: "" };
// Plain-language summary of the personal details removed from the resume text before it is sent.
const describeRemoved = (removed: Record<string, number>) => {
  const parts = Object.entries(removed).filter(([, count]) => count > 0).map(([kind, count]) => `${count} ${kind}`);
  return parts.length ? `removed ${parts.join(", ")}` : "nothing removed";
};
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
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [resumeId, setResumeId] = useState("");
  const [aiConsent, setAiConsent] = useState(false);
  const [matchSuggestions, setMatchSuggestions] = useState<MatchSuggestions | null>(null);
  const [matchBusy, setMatchBusy] = useState(false);
  const [matchError, setMatchError] = useState("");
  // Sprint 4: the exact text the server will send for the chosen resume version, shown before consent.
  const [matchPreview, setMatchPreview] = useState<MatchPreview | null>(null);
  const [previewBusy, setPreviewBusy] = useState(false);
  // Increments whenever the selected job changes or a new request starts, so a late reply is dropped.
  const matchRequest = useRef(0);
  const previewRequest = useRef(0);

  // #93: whether the job seeker asked to be reminded before this posting's deadline.
  useEffect(() => {
    if (!job?.deadline) return;
    let current = true;
    notificationsApi.reminder(job.id).then(value => { if (current) setReminder(value.enabled); }).catch(() => undefined);
    return () => { current = false; };
  }, [job?.id, job?.deadline]);

  const shownJobId = useRef<string | null>(null);
  useEffect(() => {
    shownJobId.current = job?.id ?? null;
    return () => { shownJobId.current = null; };
  }, [job?.id]);
  const toggleReminder = async () => {
    if (!job) return;
    const jobId = job.id, enable = !reminder;
    setReminderError("");
    try {
      await notificationsApi.setReminder(jobId, enable);
      if (shownJobId.current === jobId) setReminder(enable); // ignore replies for a job the user already left
    } catch (problem) {
      if (shownJobId.current === jobId) setReminderError(problem instanceof Error ? problem.message : "Could not update the reminder.");
    }
  };

  useEffect(() => {
    const controller = new AbortController();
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
    jobsApi.detail(selectedId, controller.signal).then(value => {
      if (!controller.signal.aborted) setJob(value);
    }).catch(problem => {
      if (!controller.signal.aborted) setDetailError(problem instanceof Error ? problem.message : "Could not load job details.");
    }).finally(() => { if (!controller.signal.aborted) setDetailLoading(false); });
    return () => controller.abort();
  }, [selectedId, detailRetry]);

  useEffect(() => {
    if (!selectedId) return;
    let current = true;
    api.listResumes().then(value => { if (current) setResumes(Array.isArray(value) ? value : []); }).catch(() => { if (current) setResumes([]); });
    return () => { current = false; };
  }, [selectedId]);

  // Choosing a resume fetches the exact text the server would send, so the user can read it before consenting.
  const chooseResume = async (nextResumeId: string) => {
    setResumeId(nextResumeId); setMatchSuggestions(null); setAiConsent(false); setMatchPreview(null); setMatchError("");
    const versionId = resumes.find(item => item.id === nextResumeId)?.currentVersionId ?? "";
    if (!job || !nextResumeId || !versionId) return;
    const request = ++previewRequest.current;
    setPreviewBusy(true);
    try {
      const preview = await jobsApi.matchPreview(job.id, nextResumeId, versionId);
      if (request === previewRequest.current) setMatchPreview({ ...preview, resumeId: nextResumeId, versionId });
    } catch (problem) {
      if (request === previewRequest.current) setMatchError(problem instanceof Error ? problem.message : "Could not prepare the text to send. Try again.");
    } finally {
      if (request === previewRequest.current) setPreviewBusy(false);
    }
  };

  const requestSuggestions = async () => {
    if (!job || !matchPreview || !aiConsent) return;
    const request = ++matchRequest.current;
    setMatchBusy(true); setMatchError(""); setMatchSuggestions(null);
    try {
      const result = await jobsApi.matchSuggestions(job.id, matchPreview.resumeId, matchPreview.versionId, matchPreview.digest);
      if (request === matchRequest.current) setMatchSuggestions(result);
    } catch (problem) {
      if (request === matchRequest.current) setMatchError(problem instanceof Error ? problem.message : "Could not generate suggestions. Try again.");
    } finally {
      if (request === matchRequest.current) setMatchBusy(false);
    }
  };
  const resetResults = () => { setLoading(true); setError(""); setResults(null); };
  const resetDetails = (hasSelection: boolean) => {
    shownJobId.current = null;
    setDetailLoading(hasSelection); setJob(null); setDetailError(""); setNotice("");
    setReminder(null); setReminderError("");
  };
  const selectJob = (id: string | null) => {
    if (id === selectedId) return;
    setSelectedId(id); resetDetails(id !== null);
    matchRequest.current++; previewRequest.current++;
    setMatchSuggestions(null); setMatchError(""); setMatchBusy(false); setAiConsent(false); setResumeId("");
    setMatchPreview(null); setPreviewBusy(false);
  };
  const search = (event: FormEvent) => {
    event.preventDefault(); resetResults(); selectJob(null); setPage(1); setFilters({ ...draft });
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
      <button type="button" onClick={() => { resetResults(); setDraft(emptyFilters); setFilters({ ...emptyFilters }); setPage(1); selectJob(null); }}>Clear filters</button>
    </form>
    <div className="grid jobs-content">
      <section className="card" aria-label="Job results" aria-busy={loading}>
        <h2>Job listings</h2>
        {loading && <p role="status">Loading jobs…</p>}
        {error && <div role="alert"><p>{error}</p><button onClick={() => { resetResults(); setRetry(value => value + 1); }}>Retry jobs</button></div>}
        {results && <><p role="status">{results.pagination.total} matching jobs</p>
          {results.jobs.length === 0 && <p className="empty">No jobs match your filters. Try another search or clear the filters.</p>}
          <ul className="jobs-list">{results.jobs.map(item => <li key={item.id}><article>
            <h3>{item.title}</h3><p>{item.companyName} · {item.location}</p><span className="tag">{item.category}</span>
            {item.deadline && <p className="job-deadline">Apply by {formatDeadline(item.deadline)}</p>}
            <button className="job-open" aria-pressed={selectedId === item.id} onClick={() => selectJob(item.id)}>View details for {item.title}</button>
          </article></li>)}</ul>
          {results.pagination.totalPages > 1 && <nav aria-label="Job result pages">
            <button disabled={page <= 1} onClick={() => { resetResults(); selectJob(null); setPage(value => value - 1); }}>Previous</button>
            <span>Page {page} of {results.pagination.totalPages}</span>
            <button disabled={page >= results.pagination.totalPages} onClick={() => { resetResults(); selectJob(null); setPage(value => value + 1); }}>Next</button>
          </nav>}
        </>}
      </section>
      <section className="card" aria-label="Job details" aria-busy={detailLoading}>
        <h2>Job details</h2>
        {!selectedId && <p>Select a job to see its details.</p>}
        {selectedId && detailLoading && <p role="status">Loading job details…</p>}
        {selectedId && detailError && <div role="alert"><p>{detailError}</p><button onClick={() => { resetDetails(true); setDetailRetry(value => value + 1); }}>Retry details</button></div>}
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
          {job.status === "active" && <section className="match-suggestions" aria-label="Optional AI job match suggestions">
            <h4>Optional AI match suggestions</h4>
            <p>Choose one of your resumes, read the exact text that will be sent, then opt in. The uploaded file itself is never sent.</p>
            {resumes.length === 0
              ? <p role="status">Add a resume in Profile &amp; resumes before requesting suggestions.</p>
              : <label>Resume
                <select value={resumeId} onChange={event => void chooseResume(event.target.value)}>
                  <option value="">Choose a resume</option>
                  {resumes.map(item => <option key={item.id} value={item.id}>{item.originalName}</option>)}
                </select>
              </label>}
            {previewBusy && <p role="status">Preparing the text to send…</p>}
            {matchPreview && <div className="match-preview">
              <h5>Text that will be sent</h5>
              <p>Names other than yours may remain in this text. Check it before you consent.</p>
              <p><strong>Job:</strong> {matchPreview.payload.job.title}, {matchPreview.payload.job.category}. <strong>Job description:</strong> {matchPreview.payload.job.description}</p>
              <p><strong>Your saved skills:</strong> {matchPreview.payload.profile.skills.join(", ") || "none"}</p>
              <p><strong>Your resume text</strong> ({describeRemoved(matchPreview.removed)}{matchPreview.truncated ? "; the rest of the resume is cut off" : ""}):</p>
              <pre tabIndex={0}>{matchPreview.payload.resume.text}</pre>
            </div>}
            <label className="match-consent">
              <input type="checkbox" checked={aiConsent} disabled={!matchPreview} onChange={event => { setAiConsent(event.target.checked); setMatchSuggestions(null); }} />
              Send the text shown above for an AI suggestion.
            </label>
            <button type="button" disabled={!matchPreview || !aiConsent || matchBusy || resumes.length === 0} onClick={() => void requestSuggestions()}>
              {matchBusy ? "Generating…" : matchSuggestions ? "Regenerate suggestions" : "Generate suggestions"}
            </button>
            {matchError && <p role="alert">{matchError}</p>}
            {matchSuggestions && <div aria-live="polite">
              <p>{matchSuggestions.notice}</p>
              <h5>Possible matches</h5>
              {matchSuggestions.matches.length
                ? <ul>{matchSuggestions.matches.map((item, index) => <li key={index}><strong>{item.skill}</strong> is listed in your profile; the job asks to “{item.requirement}”; your resume says “{item.evidence}”.</li>)}</ul>
                : <p>No direct skill match was identified from the saved profile.</p>}
              <h5>Requirements to review</h5>
              {matchSuggestions.gaps.length
                ? <ul>{matchSuggestions.gaps.map((item, index) => <li key={index}>Review “{item.requirement}”; your saved profile does not list a matching skill.</li>)}</ul>
                : <p>No additional explicit requirement gap was returned.</p>}
              <h5>Limitations</h5>
              <ul>{matchSuggestions.limitations.map((text, index) => <li key={index}>{text}</li>)}</ul>
              <button type="button" onClick={() => setMatchSuggestions(null)}>Dismiss suggestions</button>
            </div>}
          </section>}
          {job.status !== "active" && <p>This job is no longer accepting applications.</p>}
          {notice && <p role="status">{notice}</p>}
        </article>}
      </section>
    </div>
  </main>;
}
